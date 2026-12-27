import assert from 'node:assert/strict';
import { register } from 'node:module';
import test from 'node:test';

register(new URL('./download-queue-test-loader.mjs', import.meta.url), import.meta.url);
const { CHOICES, connectionsForDebrid, debridConnections, setDebridConnections } = await import('./debrid-connections.js');

test('debrid connections: auto gives TorBox 1 and the other services 16', () => {
  assert.deepEqual(CHOICES, ['auto', 1, 2, 4, 8, 16]);
  assert.equal(debridConnections(), 'auto');
  assert.equal(connectionsForDebrid('TorBox'), 1);
  assert.equal(connectionsForDebrid('torbox'), 1);
  assert.equal(connectionsForDebrid('Real-Debrid'), 16);
  assert.equal(connectionsForDebrid('AllDebrid'), 16);
  assert.equal(connectionsForDebrid('Premiumize'), 16);
  assert.equal(connectionsForDebrid(undefined), 16);
});

test('debrid connections: a pinned value applies to every service and can go back to auto', () => {
  setDebridConnections(1);
  assert.equal(connectionsForDebrid('TorBox'), 1);
  assert.equal(connectionsForDebrid('Real-Debrid'), 1);
  setDebridConnections(4);
  assert.equal(connectionsForDebrid('TorBox'), 4);
  setDebridConnections('not-a-choice');
  assert.equal(debridConnections(), 4, 'an unknown value is ignored');
  setDebridConnections('auto');
  assert.equal(debridConnections(), 'auto');
  assert.equal(connectionsForDebrid('TorBox'), 1);
  assert.equal(connectionsForDebrid('Real-Debrid'), 16);
});
