import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
import test from 'node:test';

register(new URL('./download-queue-test-loader.mjs', import.meta.url), import.meta.url);
const { createDownloadQueue } = await import('./download-queue.js');
const { configure, setLocale, t } = await import('../i18n/core.js');
const en = JSON.parse(readFileSync(new URL('../i18n/locales/en.json', import.meta.url), 'utf8'));
configure(code => (code === 'en' ? en : {}), en);
setLocale('en');

// A finished ShadowMount image is added to the home screen while Padrino Store stays open: the
// queue asks ShadowMount to rescan and checks back until it reports the game installed. The row
// must never tell the player to close the store (closing is not needed for the install).
const ROOT = '/data';
const release = { id: 'r1', filename: 'PPSA28000-game.exfat', url: 'https://filekeeper.net/file/abc', format: 'exfat', sizeBytes: 2500 };
const game = { id: 'PPSA28000', titleId: 'PPSA28000', title: 'Demo Game' };

test('a finished image installs itself through ShadowMount while the store stays open', async () => {
  const files = new Map();
  const dirs = new Set([ROOT, ROOT + '/homebrew', ROOT + '/downloads']);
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
    removeAsync: async path => { files.delete(path); dirs.delete(path); },
  };
  const downloads = {
    enqueue({ destination }) {
      files.set(destination, 'x'.repeat(2500));
      return {
        snapshot: { state: 'downloading' },
        subscribe(listener) {
          listener({ state: 'downloading', completedBytes: 1250, written: 1250, total: 2500, received: 1250, connections: 1, bytesPerSecond: 100 });
          listener({ state: 'completed', completedBytes: 2500, written: 2500, total: 2500, received: 2500, connections: 0, bytesPerSecond: 0 });
          return () => {};
        },
        done: Promise.resolve({ written: 2500 }),
        cancel() {},
      };
    },
  };
  const formats = { artifact: (rel, where) => ({ directory: where + '/homebrew', destination: where + '/homebrew/' + rel.filename, nextAction: 'shadowmount' }) };
  let scanned = false;
  let scans = 0;
  const http = {
    async request(url) {
      const reply = body => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
      if (url.endsWith('/version')) return reply({ status: 0, api_version: 1, capabilities: ['web_ui', 'rescan'] });
      if (url.endsWith('/scan')) { scanned = true; scans++; return reply({ status: 0 }); }
      if (url.endsWith('/games/info')) return reply({ title_id: 'PPSA28000', title_name: 'Demo Game', path: '/data/homebrew/PPSA28000-game.exfat', installed: scanned, managed: true });
      if (url.endsWith('/images')) return reply({ images: [] });
      return reply({ status: 0 });
    },
  };
  const notifications = [];
  const queue = createDownloadQueue({
    fs, downloads, http, formats, dataDir: ROOT, platform: 'ps5',
    notifications: { show: (...args) => notifications.push(args) },
    power: { keepAwake() {} },
    sources: { resolve: async () => ({ url: 'https://filekeeper.net/file/abc' }) },
    wait: ms => new Promise(resolve => setTimeout(resolve, 5)),
  });
  const id = queue.enqueue(game, release, ROOT);
  for (const end = Date.now() + 3000; Date.now() < end;) {
    const job = queue.snapshot().find(item => item.id === id);
    if (job?.state === 'installed') break;
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  const job = queue.snapshot().find(item => item.id === id);
  assert.equal(job.state, 'installed', 'the download installs itself while the store stays open: ' + JSON.stringify(job));
  assert.equal(scans, 1, 'ShadowMount was asked to rescan once');
  assert.equal(job.message, t('downloads.installed'));
  assert.ok(notifications.some(([message]) => message === t('downloads.notice.installed')));
  const saved = JSON.parse(files.get(`${ROOT}/padrino-store/downloads.json`));
  assert.equal(saved.jobs.find(item => item.id === id).state, 'installed');
  assert.equal(t('downloads.installHint'), 'Finishing the install on the home screen...');
  assert.ok(!/close padrino/i.test(t('downloads.installHint')));
  assert.ok(!/close padrino/i.test(t('downloads.installRequested')));
});
