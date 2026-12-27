import assert from 'node:assert/strict';
import { register } from 'node:module';
import test from 'node:test';

register(new URL('./download-queue-test-loader.mjs', import.meta.url), import.meta.url);
const { TORBOX_EDGES, torboxEdgeCandidates } = await import('./torbox-edges.js');

test('TorBox edge candidates: same path and token on the other known CDN hosts, never the same host', () => {
  const url = 'https://nexus-430.weur.tb-cdn.st/dld/abc-123?token=secret&x=1';
  const candidates = torboxEdgeCandidates(url);
  assert.ok(candidates.length >= 2);
  assert.ok(candidates.every((item) => item.host !== 'nexus-430.weur.tb-cdn.st'));
  for (const item of candidates) {
    assert.equal(item.url, `https://${item.host}/dld/abc-123?token=secret&x=1`);
  }
  const hosts = candidates.map((item) => item.host);
  assert.ok(hosts.includes('nexus-292.weur.tb-cdn.st'), 'a working TorBox node is a candidate');
  assert.ok(hosts.includes('torbox-bunny-cdn-proxy-xm6gm.b-cdn.net'), 'the Bunny edge target is a candidate');
  assert.ok(TORBOX_EDGES.includes('nexus.hare.tb-cdn.earth') && TORBOX_EDGES.includes('nexus.erth.tb-cdn.earth'));
});

test('TorBox edge candidates: a rewritten host can itself be moved on, and other hosts are left alone', () => {
  const moved = torboxEdgeCandidates('https://torbox-bunny-cdn-proxy-xm6gm.b-cdn.net/dld/abc?token=secret');
  assert.ok(moved.length >= 1);
  assert.ok(moved.every((item) => item.host !== 'torbox-bunny-cdn-proxy-xm6gm.b-cdn.net'));
  assert.equal(moved[0].url, `https://${moved[0].host}/dld/abc?token=secret`);
  assert.deepEqual(torboxEdgeCandidates('https://dl.real-debrid.com/d/XYZ/Game.pkg'), []);
  assert.deepEqual(torboxEdgeCandidates('https://example.com/file'), []);
  assert.deepEqual(torboxEdgeCandidates('not a url'), []);
  assert.deepEqual(torboxEdgeCandidates(null), []);
});
