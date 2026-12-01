import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  farthestZoom,
  fitted,
  opening,
  sizeOf,
  zoomedAt,
  type Camera,
} from './camera';
import type { Bounds } from './layout';
import { useGlide } from './useGlide';
import { usePanZoom } from '@/shared/lib/usePanZoom';

// Drawing back out to the whole sky once a search is cleared takes its
// time, an unhurried pull back rather than a jump
const UNFOCUS_GLIDE_MS = 1000;
// How far an arrow key moves the sky, in screen pixels
const KEY_STEP = 80;

// Where the sky is looked at from, and every way of moving it. Until the
// reader moves it themselves, it keeps every book in view as more of them
// load (`rest`, where it was last put so). Given `focus` (the part of the
// sky a search found), it glides there, and back to the whole sky once
// the search is cleared. `onTap` is told what a press that didn't move the
// sky was on.
export function useSkyCamera(
  sky: React.RefObject<HTMLDivElement | null>,
  { bounds, typicalWidth }: { bounds: Bounds; typicalWidth: number },
  focus: Bounds | null = null,
  // Where the free sky starts, below whatever floats over its top
  insetTop = 0,
  onTap?: (target: Element) => void,
) {
  // The start: everything, unless that would make the books too small
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  // Where it was last fitted to the books by itself (not by the reader),
  // for what moves only with the reader's moves to go by
  const [rest, setRest] = useState<Camera>(camera);
  // Whether the camera has been fitted yet: until then nothing is shown, so
  // the books never flash where an unfitted camera would put them
  const [placed, setPlaced] = useState(false);
  const touched = useRef(false);
  const least = farthestZoom(typicalWidth);

  const { glideTo, stopGliding, heading } = useGlide(camera, setCamera);
  // The sky's size now, once it's there
  const boxOf = () => sky.current && sizeOf(sky.current);

  // Everything in view and centred, as more books load or the window
  // changes size, until the reader moves it themselves. Before the first
  // paint, so the sky first appears already in place.
  useLayoutEffect(() => {
    const el = sky.current;
    if (!el) return;
    const refit = () => {
      if (!touched.current) {
        const fit = opening(sizeOf(el), insetTop, bounds, typicalWidth);
        setCamera(fit);
        setRest(fit);
      }
      setPlaced(true);
    };
    refit();
    const observer = new ResizeObserver(refit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [sky, bounds, typicalWidth, insetTop]);

  // Straight away, for hands on the sky: they move it, and nothing else does
  const zoomAt = useCallback(
    (px: number, py: number, factor: number) => {
      touched.current = true;
      stopGliding();
      setCamera((c) => zoomedAt(c, px, py, factor, least));
    },
    [stopGliding, least],
  );
  const pan = useCallback(
    (dx: number, dy: number) => {
      touched.current = true;
      stopGliding();
      setCamera((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
    },
    [stopGliding],
  );
  const gestures = usePanZoom(sky, {
    pan,
    zoomAt,
    onGrab: stopGliding,
    onTap,
  });

  // Zooming around the middle, gliding, for the buttons and the keyboard
  const zoomBy = (factor: number) => {
    const box = boxOf();
    if (!box) return;
    touched.current = true;
    glideTo(
      zoomedAt(heading(), box.width / 2, box.height / 2, factor, least),
      box,
    );
  };

  // A search's finds in view; once it's cleared, the whole sky again
  const focusKey = focus
    ? [focus.minX, focus.minY, focus.maxX, focus.maxY].map(Math.round).join()
    : '';
  const wasFocused = useRef(false);
  const onFocusChange = useEffectEvent(() => {
    const box = boxOf();
    if (!box) return;
    if (focus) {
      touched.current = true;
      glideTo(fitted(box, insetTop, focus, least), box);
    } else if (wasFocused.current) {
      touched.current = false;
      glideTo(
        opening(box, insetTop, bounds, typicalWidth),
        box,
        UNFOCUS_GLIDE_MS,
      );
    }
    wasFocused.current = Boolean(focus);
  });
  useEffect(() => onFocusChange(), [focusKey]);

  // Back to the sky as it opens
  const fit = () => {
    touched.current = false;
    const box = boxOf();
    if (box) glideTo(opening(box, insetTop, bounds, typicalWidth), box);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, () => void> = {
      ArrowLeft: () => pan(KEY_STEP, 0),
      ArrowRight: () => pan(-KEY_STEP, 0),
      ArrowUp: () => pan(0, KEY_STEP),
      ArrowDown: () => pan(0, -KEY_STEP),
      '+': () => zoomBy(1.25),
      '=': () => zoomBy(1.25),
      '-': () => zoomBy(0.8),
      '0': fit,
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    move();
  };

  return {
    camera,
    rest,
    placed,
    dragging: gestures.dragging,
    fit,
    zoomIn: () => zoomBy(1.3),
    zoomOut: () => zoomBy(1 / 1.3),
    handlers: { ...gestures.handlers, onKeyDown },
  };
}
