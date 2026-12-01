import { useEffect, useRef } from 'react';
import { pageScrollY, scrollPageTo } from '@/shared/lib/pageScroll';
import { softSwitchAt } from '@/shared/lib/softSwitch';
import type { Step } from './StepHeading';

// How far below the top of the screen a step's start is brought, clear of
// the tabs floating there
const ROOM_ABOVE = 96;

// Where the page scrolls to for `el`'s start to sit that far down
const startOfEl = (el: HTMLElement) =>
  pageScrollY(el) + el.getBoundingClientRect().top - ROOM_ABOVE;

// Each step starts from its heading (`heading`). Once the new step is on
// screen, as the page may have changed height with it (on a phone the second
// step drops the cover choices); only if the heading is out of easy view
// (adding a book, anywhere below the top third of the screen; changing one, off
// it). The steps are switched between at the heading or after being brought
// there (`switchFromBelow`), adding a book as changing one, so only a heading
// out of sight altogether is, e.g. when a problem on the other step sends the
// reader over to it. `form`: for the form's own element; `toHeading`: back up
// to the step's start, to what's missing there.
export function useStepScroll(
  step: Step,
  editing: boolean,
  setStep: (step: Step) => void,
) {
  const heading = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // The step last scrolled to: only a change of step moves the page, not
  // the form's first showing (however many times that's run, as React's
  // strict mode does in development)
  const shown = useRef(step);
  // Up to the step's heading, gently
  const toHeading = () => {
    const el = heading.current;
    if (!el) return;
    scrollPageTo(startOfEl(el), 'smooth', el);
  };
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    const top = heading.current?.getBoundingClientRect().top;
    const inView =
      top !== undefined && top > 0 && top < innerHeight / (editing ? 1 : 3);
    if (top === undefined || inView) return;
    toHeading();
  }, [step, editing]);

  // Over to the other step from the buttons below it: up
  // to where that step starts first, the book's from its cover, the copy's
  // from the tabs; and kept there as the step changes, though what's above
  // may change with it (on a phone, the copy has no cover choices)
  const switchFromBelow = (next: Step) => {
    const startOf = () => {
      const start = next === 'book' ? form.current : heading.current;
      return start ? Math.max(0, startOfEl(start)) : 0;
    };
    softSwitchAt(
      startOf(),
      () => setStep(next),
      () => scrollPageTo(startOf()),
    );
  };
  return { heading, form, switchFromBelow, toHeading };
}
