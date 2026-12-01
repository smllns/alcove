// What's shared by things carried by a finger and let go (useSwipeAway,
// usePullDown): when it was carried rather than tapped, and when letting
// go flings it away however short the way

// Further than this, it was carried, not tapped
export const TAP = 8;
// How fast it must be going to be flung (px per ms)
const FLING = 0.5;

// How fast it's going, smoothed a little over the last few moves: from
// `v`, moved `dy` more over `dt` ms
export const smoothedSpeed = (v: number, dy: number, dt: number) =>
  v * 0.4 + (dy / dt) * 0.6;

// Whether letting go at `at` flings it: only if fresh (its last move, at
// `last`, under 100ms before), fast enough, and going the way it's carried
// (`way`, by its sign)
export const flung = (v: number, way: number, last: number, at: number) =>
  at - last < 100 && Math.abs(v) > FLING && Math.sign(v) === Math.sign(way);
