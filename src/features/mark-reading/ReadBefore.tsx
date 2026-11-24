import { History } from 'lucide-react';
import type { PastRead } from '@/entities/book/types';
import { fromDay, monthName } from '@/shared/lib/dates';

// "March 2023", from the day a read ended, or else began
const when = (read: PastRead) => {
  const day = fromDay(read.finished ?? read.started ?? '');
  return day ? monthName(day) : 'once';
};

// The times the reader read the book before, in a line under where they
// are with it now: "Read before: February 2019 · March 2023, unfinished".
// Nothing for a book never read before. (Changed in the book's details.)
export function ReadBefore({ reads }: { reads?: PastRead[] }) {
  if (!reads?.length) return null;
  return (
    <p className='mt-4 flex items-start gap-2 text-[0.8125rem] text-muted'>
      <History size={14} className='mt-0.5 shrink-0' />
      <span>
        Read before:{' '}
        {reads
          .map((read) => when(read) + (read.dnf ? ', unfinished' : ''))
          .join(' · ')}
      </span>
    </p>
  );
}
