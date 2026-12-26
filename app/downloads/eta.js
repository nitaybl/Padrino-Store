// Smoothed speed and a steady time-left estimate.
//
// The engine reports the speed of the last instant (bytesPerSecond), so the number swings every
// time a range opens, closes or is retried — and a time-left drawn straight from it jumps around.
// Here the speed behind an estimate is an exponential moving average (about 6 s), and the seconds
// a row or the panel shows only move when the new estimate really differs from the shown one
// (hysteresis: 12 % or 3 s, whichever is larger, at most once every 2 s, and a refresh every 5 s
// so a slow drift still shows). The result glides instead of flickering.

  var TAU_MS = 6e3;
  var MIN_STEP = 0.12;
  var MIN_SECONDS = 3;
  var REFRESH_MS = 5e3;
  var MIN_INTERVAL_MS = 2e3;

  // Moving average of a value sampled at irregular times; a gap longer than four time constants
  // starts over from what is moving now.
  function createEwma({ tauMs = TAU_MS } = {}) {
    let last = 0, value = 0, has = false;
    return (instant, when) => {
      const sample = Math.max(0, Number(instant) || 0);
      if (!has) {
        has = true;
        last = when;
        value = sample;
        return value;
      }
      const dt = Math.max(0, when - last);
      last = when;
      if (dt > tauMs * 4) value = sample;
      else value += (1 - Math.exp(-dt / tauMs)) * (sample - value);
      return value;
    };
  }

  // Whole seconds left, changing only on a real difference. Null when there is nothing to estimate.
  function createSteady({ minStep = MIN_STEP, minSeconds = MIN_SECONDS, refreshMs = REFRESH_MS, minIntervalMs = MIN_INTERVAL_MS } = {}) {
    let shown = null, shownAt = -1e15, changedAt = -1e15;
    return (seconds, when) => {
      if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) {
        if (shown === null) return null;
        shown = null;
        shownAt = when;
        changedAt = when;
        return null;
      }
      const rounded = Math.max(1, Math.round(seconds));
      if (shown === null) {
        shown = rounded;
        shownAt = when;
        changedAt = when;
        return shown;
      }
      const diff = Math.abs(seconds - shown);
      // A jump of half the estimate or more (the speed died or came back) shows at once; a normal
      // correction waits its turn so the number never ticks more than twice a second.
      const bigJump = diff >= shown * 0.5;
      if (!bigJump && when - changedAt < minIntervalMs) return shown;
      if (bigJump || when - shownAt >= refreshMs || diff >= Math.max(minSeconds, shown * minStep)) {
        if (rounded === shown) {
          shownAt = when;
          return shown;
        }
        shown = rounded;
        shownAt = when;
        changedAt = when;
      }
      return shown;
    };
  }

export { TAU_MS, MIN_STEP, MIN_SECONDS, REFRESH_MS, MIN_INTERVAL_MS, createEwma, createSteady };
