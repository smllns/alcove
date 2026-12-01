import { HOVER } from '@/shared/lib/useMediaQuery';
import type { Bounds } from './layout';

// How big the sky is on screen, in pixels
export type Size = { width: number; height: number };

// Where the sky is looked at from: the screen position of the sky's origin,
// and the zoom
export type Camera = { x: number; y: number; zoom: number };

export const MIN_ZOOM = 0.2;
const MAX_ZOOM = 3;
// The closest the whole sky is ever fitted: a handful of books fill the
// screen nicely without any one of them turning huge
const MAX_FIT_ZOOM = 1.6;
// Room left around the books when the whole sky is fitted on screen
const FIT_SIDE = 40;
const FIT_ENDS = 48;

// On a touch screen, how small a typical cover may be zoomed out to, in
// pixels: there, with the whole of a big library in view at once, the
// phone runs out of memory for the covers, the page goes blank and lags
const FARTHEST_TOUCH_WIDTH = 36;

const clampZoom = (zoom: number, least = MIN_ZOOM) =>
  Math.min(Math.max(zoom, least), MAX_ZOOM);

// The furthest out the sky may be zoomed, for covers `typicalWidth` across
// in the sky: anywhere on a screen with a pointer, not too far on a touch
// screen
export const farthestZoom = (typicalWidth: number) =>
  typicalWidth && !matchMedia(HOVER).matches
    ? Math.max(FARTHEST_TOUCH_WIDTH / typicalWidth, MIN_ZOOM)
    : MIN_ZOOM;

// `camera` zoomed by `factor`, keeping the point of the sky under (px, py)
// on the screen where it is, never further out than `least`
export function zoomedAt(
  camera: Camera,
  px: number,
  py: number,
  factor: number,
  least = MIN_ZOOM,
): Camera {
  const zoom = clampZoom(camera.zoom * factor, least);
  const k = zoom / camera.zoom;
  return { zoom, x: px - (px - camera.x) * k, y: py - (py - camera.y) * k };
}

// The camera that shows every book centred in the free part of `box`,
// below `insetTop` (where the tabs and the search sit over the sky). With
// `readable`, never further out than that: a library that would only fit
// smaller is shown at that zoom instead, centred on the heart of the
// galaxy, the rest of it past the edges.
export function fitted(
  box: Size,
  insetTop: number,
  bounds: Bounds,
  readable = MIN_ZOOM,
): Camera {
  const width = bounds.maxX - bounds.minX + FIT_SIDE * 2;
  const height = bounds.maxY - bounds.minY;
  const top = Math.min(insetTop, box.height / 2);
  const room = box.height - top - FIT_ENDS * 2;
  const whole = Math.min(box.width / width, room / height, MAX_FIT_ZOOM);
  const zoom = clampZoom(whole, readable);
  return {
    zoom,
    x: box.width / 2 - ((bounds.minX + bounds.maxX) / 2) * zoom,
    y: top + FIT_ENDS + room / 2 - ((bounds.minY + bounds.maxY) / 2) * zoom,
  };
}

// How wide a typical cover should look at the start, at the least: big
// enough to know the book by, on a phone, and a little bigger again where
// there's room (a sky WIDE or wider). A library too big to fit at this
// size opens on the heart of its galaxy, the rest of it past the edges, a
// drag away; a new book never makes the others smaller.
const READABLE_WIDTH = 52;
const READABLE_WIDTH_WIDE = 64;
const WIDE = 768;

// The sky as it opens, in a sky of `box`'s size: every book in view,
// unless that would make a typical cover (`typicalWidth` across, in the
// sky) look smaller than readable
export const opening = (
  box: Size,
  insetTop: number,
  bounds: Bounds,
  typicalWidth: number,
) =>
  fitted(
    box,
    insetTop,
    bounds,
    typicalWidth
      ? (box.width < WIDE ? READABLE_WIDTH : READABLE_WIDTH_WIDE) / typicalWidth
      : MIN_ZOOM,
  );

// The sky's own size, unscaled: it may be growing or shrinking into view
// as it comes or goes
export const sizeOf = (el: HTMLElement): Size => ({
  width: el.clientWidth,
  height: el.clientHeight,
});
