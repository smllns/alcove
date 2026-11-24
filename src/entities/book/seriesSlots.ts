import type { Book } from './types';

// One place in a series: its number, if it has one, and the reader's
// book there, if they have it
export type SeriesSlot = { number?: number; book?: Book };

// The most places a series is laid out with gaps for the books missing;
// past that, only the reader's own are shown
const MOST = 12;

const nameOf = (book: Book) => book.series?.name.trim().toLowerCase();

// A book's series as the reader has it, in order: a place for every
// number up to the highest known, each with the reader's book in it or
// none, then any of theirs in it without a number. `shelf`: the reader's
// books, the book itself among them or not (one from the catalogue).
export function seriesSlots(book: Book, shelf: Book[]): SeriesSlot[] {
  const name = nameOf(book);
  if (!name) return [];
  const mates = [
    book,
    ...shelf.filter((other) => other.id !== book.id && nameOf(other) === name),
  ];
  const numbered = new Map<number, Book>();
  for (const mate of mates) {
    const number = mate.series?.number;
    if (number !== undefined && !numbered.has(number))
      numbered.set(number, mate);
  }
  const unnumbered = mates
    .filter((mate) => mate.series?.number === undefined)
    .map((mate) => ({ book: mate }));
  const numbers = [...numbered.keys()].sort((a, b) => a - b);
  const last = numbers.at(-1) ?? 0;
  // Whole numbers from the first, where there aren't too many to show
  const gapped =
    last <= MOST && numbers.every(Number.isInteger)
      ? Array.from({ length: last }, (_, i) => i + 1)
      : numbers;
  return [
    ...gapped.map((number) => ({ number, book: numbered.get(number) })),
    ...unnumbered,
  ];
}
