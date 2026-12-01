import {
  useCallback,
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { Camera, Size } from './camera';
import { between, easeOut, GLIDE_MS } from './glide';
import { reducedMotionNow } from '@/shared/lib/motion';

// Gliding the sky's `camera` to another, for the buttons and keys: the
// frame in flight, and where it's headed (`heading`, so a second click
// carries on from there); `stopGliding`, for hands on the sky
export function useGlide(
  camera: Camera,
  setCamera: Dispatch<SetStateAction<Camera>>,
) {
  const frame = useRef(0);
  const goal = useRef<Camera | null>(null);
  const latest = useRef(camera);
  useEffect(() => {
    latest.current = camera;
  }, [camera]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const stopGliding = useCallback(() => {
    cancelAnimationFrame(frame.current);
    goal.current = null;
  }, []);

  // To `target`, in a sky of `box`'s size, taking `duration`
  const glideTo = (target: Camera, box: Size, duration = GLIDE_MS) => {
    stopGliding();
    // Without motion, it's there on the next frame, like any other glide
    if (reducedMotionNow()) {
      frame.current = requestAnimationFrame(() => setCamera(target));
      return;
    }
    goal.current = target;
    const from = latest.current;
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - began) / duration, 1);
      setCamera(between(from, target, easeOut(t), box));
      if (t < 1) frame.current = requestAnimationFrame(step);
      else goal.current = null;
    };
    frame.current = requestAnimationFrame(step);
  };

  const heading = () => goal.current ?? latest.current;
  return { glideTo, stopGliding, heading };
}
