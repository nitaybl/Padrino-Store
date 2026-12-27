// Pure progress-bar math, kept out of the JSX file so the unit tests can import it.

// A fraction that is always 0..1: a missing, NaN or out-of-range value cannot push a fill bar
// outside its track (or make it disappear).
export function clampFraction(fraction) {
  const value = Number(fraction);
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

// How far (in logical / layout px) a full-track fill slides to show `fraction` of a fixed track.
// motion x/y values are logical px: the runtime multiplies translateX by the screen scale itself
// (ps5-react/runtime/js/motion/values.js), so callers must NOT pre-multiply by ui/scale.js px() —
// doing that moved the fill 1.5x too far at 1080p, leaving it invisible until about a third done.
export function fillShift(fraction, width) {
  return (1 - clampFraction(fraction)) * width;
}

// Width of the fill in a track that stretches to its parent: a percentage resolved against the
// track's real width, so the fill ends at the track's right edge at every screen scale.
export function fillWidth(fraction) {
  return `${clampFraction(fraction) * 100}%`;
}
