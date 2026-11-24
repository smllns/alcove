import type { Book, ReadingState } from './types';

// Where the reader is with a book, each in a colour of its own (theme.css):
// how it's asked in the form (`label`), how it's shown on the book
// (`badge`), and the colour both carry
export const readingStates: {
  value: ReadingState;
  label: string;
  badge: string;
  tone: string;
}[] = [
  {
    value: 'read',
    label: 'Read it',
    badge: 'Read',
    tone: 'var(--read)',
  },
  {
    value: 'reading',
    label: 'Reading now',
    badge: 'Reading now',
    tone: 'var(--reading)',
  },
  {
    value: 'unread',
    label: 'Not yet',
    badge: 'Not read yet',
    tone: 'var(--unread)',
  },
  {
    value: 'dnf',
    label: 'Didn’t finish',
    badge: 'Didn’t finish',
    tone: 'var(--dnf)',
  },
];

export const readingState = (state: ReadingState) =>
  readingStates.find((s) => s.value === state)!;

// The page the reader's got to in a book they're reading, if they've said
export const pageReached = (book: Book) =>
  (book.copy?.reading === 'reading' && book.copy.progress) || undefined;

// How far that is: "page 312 of 880", or "page 312" with the pages unknown
export const pageLine = (page: number, pages?: number) =>
  pages ? `page ${page} of ${pages}` : `page ${page}`;
