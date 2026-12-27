import assert from 'node:assert/strict';
import { register } from 'node:module';
import test from 'node:test';

register(new URL('./download-queue-test-loader.mjs', import.meta.url), import.meta.url);
const { createDownloadQueue } = await import('./download-queue.js');
const { alertsBetween } = await import('../downloads/alerts.js');
const { t } = await import('../i18n/core.js');

// A finished download used to stay on "Downloading" at 100% (and the queue stayed unsaved):
// the completion emit ran the toast's folder check, whose fs.exists on "<image>.exfat/eboot.bin"
// throws ENOTDIR on the console; that one throw aborted emit2() before the screens after it and
// before save(). These tests hold both lines: a throwing subscriber cannot starve the others or
// disk, and the queue moves on to the job waiting behind the finished one.

const ROOT = '/data';
const release1 = { id: 'source-1', filename: 'PPSA15246-game-v01.070.100.exfat', url: 'https://filekeeper.net/file/abc', format: 'exfat', sizeBytes: 2500 };
const release2 = { id: 'source-2', filename: 'PPSA99257-native.zip', url: 'https://filekeeper.net/file/def', format: 'zip', sizeBytes: 2500 };
const game1 = { id: 'PPSA15246', title: 'Teardown' };
const game2 = { id: 'PPSA99257', title: 'PS5 Browser' };

function harness() {
  const files = new Map();
  const dirs = new Set([ROOT, ROOT + '/homebrew', ROOT + '/downloads', ROOT + '/downloads/archives']);
  const fs = {
    exists: path => dirs.has(path) || files.has(path),
    stat: path => dirs.has(path) ? { isDirectory: true, device: 'dev1', inode: 'root', modified: 0 } :
      files.has(path) ? { isFile: true, size: files.get(path).length, modified: 0 } : null,
    diskUsage: () => ({ free: 1024 ** 4 }),
    mkdir: path => { dirs.add(path); },
    writeFile: (path, data) => { files.set(path, data); },
    readFile: path => files.get(path) ?? '',
    rename: (source, target) => { if (files.has(source)) { files.set(target, files.get(source)); files.delete(source); } },
    readDir: () => [],
    remove: path => { files.delete(path); },
    removeAsync: async path => { files.delete(path); },
  };
  const started = [];
  const downloads = {
    enqueue({ destination }) {
      started.push(destination);
      files.set(destination + '.part', 'x'.repeat(2500));
      files.set(destination, 'x'.repeat(2500));
      return {
        snapshot: { state: 'downloading' },
        subscribe(listener) {
          listener({ state: 'connecting', written: 0, total: 2500, received: 0, connections: 1, bytesPerSecond: 0 });
          listener({ state: 'downloading', completedBytes: 1200, written: 1200, total: 2500, received: 1200, connections: 1, bytesPerSecond: 100 });
          listener({ state: 'completed', completedBytes: 2500, written: 2500, total: 2500, received: 2500, connections: 0, bytesPerSecond: 0 });
          return () => {};
        },
        done: Promise.resolve({ written: 2500 }),
        cancel() {},
      };
    },
  };
  const formats = {
    artifact: (release, where) => release.format === 'exfat'
      ? { directory: where + '/homebrew', destination: where + '/homebrew/' + release.filename, nextAction: 'shadowmount' }
      : { directory: where + '/downloads/archives', destination: where + '/downloads/archives/' + release.filename, nextAction: 'downloaded' },
  };
  const notifications = [];
  const queue = createDownloadQueue({
    fs, downloads, formats, dataDir: ROOT, platform: 'desktop',
    notifications: { show: (...args) => notifications.push(args) },
    power: { keepAwake() {} },
    sources: { resolve: async () => ({ url: 'https://filekeeper.net/file/abc' }) },
  });
  return { queue, files, notifications, started };
}

async function settled(queue, id, states, untilMs = 3000) {
  for (const end = Date.now() + untilMs; Date.now() < end;) {
    const job = queue.snapshot().find(item => item.id === id);
    if (states.includes(job?.state)) return job;
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  throw new Error('Queue did not settle: ' + JSON.stringify(queue.snapshot().find(item => item.id === id)));
}

test('completion reaches every screen and disk even when the toast alert listener throws, then the next job runs', async () => {
  const { queue, files, notifications } = harness();
  const seen = [];
  const alerts = [];
  let calls = 0;
  // First subscriber: like a toast, it is synchronously told of the completion and throws (the old
  // ENOTDIR from a .exfat image's folder probe). The screens subscribed after it must still hear it.
  queue.subscribe(jobs => {
    if (jobs.some(job => job.state === 'downloaded')) { calls++; throw new Error('fs.stat /data/homebrew/x.exfat/eboot.bin: Not a directory'); }
  });
  queue.subscribe(jobs => { seen.push(jobs.map(job => `${job.id}:${job.state}`)); });
  // The real alert builder, against a disk whose fs.exists throws under a file, must not throw.
  let previous = null;
  queue.subscribe(jobs => {
    if (previous) alerts.push(...alertsBetween(previous, jobs, {
      exists: path => { throw new Error(`ENOTDIR ${path}`); },
      readDir: () => { throw new Error('Not a directory'); },
    }));
    previous = jobs;
  });

  const first = queue.enqueue(game1, release1, ROOT);
  const second = queue.enqueue(game2, release2, ROOT);
  const job = await settled(queue, first, ['downloaded']);
  assert.equal(job.written, 2500);
  assert.ok(calls >= 1, 'the throwing subscriber really ran on the completion');
  assert.ok(seen.some(states => states.includes(`${first}:downloaded`)),
    'listeners after the throwing one receive the completion: ' + seen.join(' | '));

  const saved = JSON.parse(files.get(`${ROOT}/padrino-store/downloads.json`));
  const savedJob = saved.jobs.find(item => item.id === first);
  assert.equal(savedJob.state, 'downloaded', 'the finished state is on disk, not the old downloading one');
  assert.equal(savedJob.written, 2500);
  assert.equal(savedJob.total, 2500);
  assert.ok(notifications.some(([message]) => message === t('downloads.notice.complete')));

  const finished = alerts.filter(alert => alert.title === 'Teardown');
  assert.equal(finished.length, 1);
  assert.equal(finished[0].kind, 'complete');
  assert.equal(finished[0].folder, '', 'a plain image file is never offered for compression');

  const next = await settled(queue, second, ['file-downloaded']);
  assert.equal(next.error, '', 'the queued job behind the finished one started and finished');
});
