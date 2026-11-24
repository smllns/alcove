import type { CopyDetails, PastRead, ReadingState } from './types';

// Whether this time is over: read to the end, or put down
export const isOver = (state?: ReadingState | '') =>
  state === 'read' || state === 'dnf';

// What the day a time ended on is called: finished, or stopped
export const endLabel = (dnf: boolean) => (dnf ? 'Stopped' : 'Finished');

// Said under a finish left empty for one begun: it's being read still
export const OPEN_END_HINT = 'If left empty, it goes under Reading now.';

// One time the reader read a book: before (`reads`), or this time, as far
// as it's got: finished, being read, or put down
export type Read = {
  started?: string;
  finished?: string;
  how: 'read' | 'reading' | 'dnf';
};

const pastRead = ({ started, finished, dnf }: PastRead): Read => ({
  started,
  finished,
  how: dnf ? 'dnf' : 'read',
});

// Every time the reader read a book, the earliest first: those before,
// then this one, if it's begun
export function readsOf(copy?: Partial<CopyDetails>): Read[] {
  const past = (copy?.reads ?? []).map(pastRead);
  const now = copy?.reading;
  if (!isOver(now) && now !== 'reading') return past;
  return [
    ...past,
    {
      started: copy?.started,
      finished: now === 'reading' ? undefined : copy?.finished,
      how: now,
    },
  ];
}

// Every day the reader finished the book on (not those they put it down
// on), the earliest first. Mirrors finishedDays on the server.
export const finishedDays = (copy?: Partial<CopyDetails>) =>
  readsOf(copy)
    .flatMap((read) =>
      read.how === 'read' && read.finished ? [read.finished] : [],
    )
    .sort();

// Whether the reader has ever read it to the end, this time or before
export const everRead = (copy?: Partial<CopyDetails>) =>
  readsOf(copy).some((read) => read.how === 'read');

// This time, finished or put down, put away among the times before, for
// another to begin
export const pastOf = (copy: Partial<CopyDetails>): PastRead[] => [
  ...(copy.reads ?? []),
  {
    started: copy.started,
    finished: copy.finished,
    ...(copy.reading === 'dnf' && { dnf: true }),
  },
];
