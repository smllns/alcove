import { today } from '@/shared/lib/dates';
import { isOver, pastOf } from './reads';
import type { CopyDetails, ReadingState } from './types';

type Marks = Pick<
  CopyDetails,
  'reading' | 'started' | 'finished' | 'progress' | 'reads'
>;

// A book marked in one go as being read, read, put down or not read yet,
// its days following along: begun today, unless it was already being
// read (from when it was begun, at the page it's got to); finished, or put
// down, today, unless that's known already; not read (this time), no days
// and no page. A time that was over (read, or put down) is never lost:
// begun again, or marked not read to read again, it goes among the
// reads before.
export function marked(
  copy: Partial<CopyDetails> | undefined,
  reading: ReadingState,
  day = today(),
): Marks {
  const was = copy?.reading;
  const kept = copy && isOver(was) && { reads: pastOf(copy) };
  if (reading === 'reading' && was === 'reading')
    return { reading, started: copy?.started || day };
  if (isOver(reading))
    return {
      reading,
      started: copy?.started,
      finished: (was === reading && copy?.finished) || day,
      progress: reading === 'dnf' ? copy?.progress : undefined,
    };
  return {
    reading,
    started: reading === 'reading' ? day : undefined,
    finished: undefined,
    progress: undefined,
    ...kept,
  };
}

// A new first day, the finish cleared when it's moved past it, so the
// reading never ends before it began
export const startedOn = (
  copy: Partial<CopyDetails> | undefined,
  day: string,
): Marks => ({
  started: day || undefined,
  ...(day && copy?.finished && copy.finished < day && { finished: undefined }),
});
