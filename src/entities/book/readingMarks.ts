import { today } from '@/shared/lib/dates';
import type { CopyDetails, ReadingState } from './types';

type Marks = Pick<CopyDetails, 'reading' | 'started' | 'finished' | 'progress'>;

// A book marked in one go as being read, read or not read yet, its days
// following along: begun today, unless it was already being read (from
// when it was begun, at the page it's got to); finished today, unless a
// finish is known already; not read, no days and no page at all
export function marked(
  copy: Partial<CopyDetails> | undefined,
  reading: ReadingState,
  day = today(),
): Marks {
  const going = copy?.reading === 'reading';
  if (reading === 'reading')
    return {
      reading,
      started: (going && copy.started) || day,
      finished: undefined,
      progress: going ? copy.progress : undefined,
    };
  if (reading === 'read')
    return {
      reading,
      started: copy?.started,
      finished: copy?.finished || day,
      progress: undefined,
    };
  return {
    reading,
    started: undefined,
    finished: undefined,
    progress: undefined,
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
