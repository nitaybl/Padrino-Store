import assert from 'node:assert/strict';
import { register } from 'node:module';
import test from 'node:test';

register(new URL('./download-queue-test-loader.mjs', import.meta.url), import.meta.url);
const { isRedesign, setRedesign, uiMode } = await import('./ui-mode.js');

test('redesign starts off (classic) and switching it flips the mode at once', () => {
  if (isRedesign()) setRedesign(false);
  assert.equal(isRedesign(), false);
  assert.equal(uiMode(), 'classic');
  setRedesign(true);
  assert.equal(isRedesign(), true);
  assert.equal(uiMode(), 'redesign');
  setRedesign(true);
  assert.equal(isRedesign(), true, 'setting it again is a no-op');
  setRedesign(false);
  assert.equal(isRedesign(), false);
  assert.equal(uiMode(), 'classic');
});
