import assert from 'node:assert/strict';
import { register } from 'node:module';
import test from 'node:test';

register(new URL('./download-queue-test-loader.mjs', import.meta.url), import.meta.url);
const { createDownloadQueue } = await import('./download-queue.js');

// Saving the queue calls synchronous fs.writeFile + fs.rename. On the console those block the JS
// thread for seconds while the download engine is writing, which froze the progress bar and the
// whole screen mid-download. Progress events must only update memory and notify listeners; the
// queue is saved on state changes and at the end.
const ROOT = '/data';
const release = { id: 'source-1', filename: 'game.pkg', url: 'https://filekeeper.net/file/abc', format: 'pkg', sizeBytes: 2500 };
const game = { id: 'PPSA28000', title: 'Demo' };

test('download progress does not write the queue file (no blocking fs calls between state changes)', async () => {
  const files = new Map();
  const dirs = new Set([ROOT, ROOT + '/downloads', ROOT + '/downloads/files']);
  let writes = 0, renames = 0;
  const fs = {
    exists: (path) => dirs.has(path) || files.has(path),
    stat: (path) => dirs.has(path) ? { isDirectory: true, device: 'dev1', inode: 'root', modified: 0 } :
      files.has(path) ? { isFile: true, size: String(files.get(path)).length, modified: 0 } : null,
    diskUsage: () => ({ free: 1024 ** 4 }),
    mkdir: (path) => { dirs.add(path); },
    writeFile: (path, data) => { writes++; files.set(path, data); },
    readFile: (path) => files.get(path) ?? '',
    rename: (source, target) => { renames++; if (files.has(source)) { files.set(target, files.get(source)); files.delete(source); } },
    readDir: () => [],
    remove: (path) => { files.delete(path); },
    removeAsync: async (path) => { files.delete(path); dirs.delete(path); },
  };
  const progress = [];
  const downloads = {
    enqueue({ destination }) {
      // The engine finishes by moving .part to the destination; the mock creates both so the
      // finished-file check reads a real file.
      files.set(destination + '.part', 'x'.repeat(2500));
      files.set(destination, 'x'.repeat(2500));
      return {
        snapshot: { state: 'downloading' },
        subscribe(listener) {
          const beforeEvents = writes + renames;
          for (let i = 1; i <= 25; i++) {
            const p = { state: 'downloading', completedBytes: i * 100, written: i * 100, total: 2500, received: 100, connections: 1, bytesPerSecond: 100 };
            listener(p);
            progress.push(p);
          }
          assert.equal(writes + renames - beforeEvents, 0, 'progress events must not touch the filesystem');
          return () => {};
        },
        done: Promise.resolve({ written: 2500 }),
        cancel() {},
      };
    },
  };
  const formats = { artifact: (rel, where) => ({ directory: where + '/downloads/files', destination: where + '/downloads/files/' + rel.filename, nextAction: 'downloaded' }) };
  const queue = createDownloadQueue({
    fs, downloads, formats, dataDir: ROOT, platform: 'desktop',
    notifications: { show() {} }, power: { keepAwake() {} },
    sources: { resolve: async () => ({ url: 'https://filekeeper.net/file/abc' }) },
  });

  const before = writes + renames;
  const id = queue.enqueue(game, release, ROOT);
  for (let end = Date.now() + 3000; Date.now() < end;) {
    const job = queue.snapshot().find((item) => item.id === id);
    if (job && ['file-downloaded', 'failed'].includes(job.state)) break;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  const job = queue.snapshot().find((item) => item.id === id);
  assert.equal(job.state, 'file-downloaded', job.error);
  assert.equal(job.written, 2500);
  assert.equal(job.total, 2500);
  assert.ok(progress.length >= 20, 'the progress callback ran');
  assert.ok(writes + renames > before, 'state changes still save the queue');
});
