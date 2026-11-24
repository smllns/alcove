import { useRef } from 'react';
import { isOver } from '@/entities/book/reads';
import type { ReadingState } from '@/entities/book/types';
import { today } from '@/shared/lib/dates';
import type { DraftForm } from './BookForm';
import { entryId, type ReadEntry } from './entries';

type Reads = (update: (entries: ReadEntry[]) => ReadEntry[]) => void;

// Where the reader is with the book, as it's picked in the form: being
// read begun today, unless a start is given. A time that was over (read,
// or put down) is never lost: begun again, or marked not read to read
// again, it goes among the times before (`reads`), and comes back from
// there if the pick is taken back.
export function useReadingPick(form: DraftForm, reads: Reads) {
  // The time just put away, and how it stood, to bring it back
  const away = useRef<{
    id: number;
    reading: ReadingState;
    started: string;
    finished: string;
  } | null>(null);

  return (next: ReadingState | '') => {
    const v = form.values;
    const was = v['copy.reading'];
    const last = away.current;
    if (last && next === last.reading) {
      away.current = null;
      reads((list) => list.filter((read) => read.id !== last.id));
      form.setValues((now) => ({
        ...now,
        'copy.reading': last.reading,
        'copy.started': last.started,
        'copy.finished': last.finished,
      }));
      return;
    }
    if (isOver(was) && !isOver(next)) {
      const time = {
        id: entryId(),
        started: v['copy.started'],
        finished: v['copy.finished'],
      };
      away.current = { ...time, reading: was };
      reads((list) => [...list, { ...time, dnf: was === 'dnf' }]);
      form.setValues((now) => ({
        ...now,
        'copy.reading': next,
        'copy.started': next === 'reading' ? today() : '',
        'copy.finished': '',
      }));
      return;
    }
    form.setValues((now) => ({
      ...now,
      'copy.reading': next,
      ...(next === 'reading' &&
        !now['copy.started'] && { 'copy.started': today() }),
    }));
  };
}
