import assert from 'node:assert/strict';
import test from 'node:test';
import { clampFraction, fillShift, fillWidth } from './progress.js';

test('a fixed-width fill slides in logical px, never pre-scaled by px()', () => {
  // motion x is scaled by the runtime itself (values.js: x * screen scale), so shifting by 624
  // (px(416) at 1080p) moved the fill 1.5x too far and hid it until a third of the bar.
  assert.equal(fillShift(0, 416), 416);
  assert.equal(fillShift(0.25, 416), 312);
  assert.equal(fillShift(0.5, 416), 208);
  assert.equal(fillShift(1, 416), 0);
});

test('fractions are clamped to the track', () => {
  assert.equal(clampFraction(-0.4), 0);
  assert.equal(clampFraction(1.7), 1);
  assert.equal(clampFraction(undefined), 0);
  assert.equal(clampFraction(NaN), 0);
  assert.equal(clampFraction(0.415), 0.415);
  assert.equal(fillShift(5, 200), 0);
  assert.equal(fillShift(-1, 200), 200);
});

test('a stretched track expresses its fill as a percentage of the real width', () => {
  assert.equal(fillWidth(0), '0%');
  assert.equal(fillWidth(0.415), '41.5%');
  assert.equal(fillWidth(1), '100%');
  assert.equal(fillWidth(3), '100%');
});
