import { ways } from '@/entities/book/acquired';
import type { Book } from '@/entities/book/types';
import { finishedDays } from '@/entities/book/reads';
import { byOption } from '@/entities/book/tallies';

// The months of the stats: when books came to the reader, and when they
// were finished (a book read again, each time), going only by the days the
// reader gave for them (a book brought into alcove all at once with the
// rest has no such day, and doesn't count)

type When = { year: number; month: number };
export type DaysOf = (book: Book) => When[];

// A calendar day as the book's details keep it, YYYY-MM-DD
const when = (day?: string): When | null =>
  day && day.length >= 7
    ? { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) - 1 }
    : null;

// The day the reader says a book came to them
export const cameOn: DaysOf = (book) => {
  const day = when(book.copy?.acquired?.date);
  return day ? [day] : [];
};

// The days they finished reading it, once for each time they read it
export const finishedOn: DaysOf = (book) =>
  finishedDays(book.copy).flatMap((day) => when(day) ?? []);

// Every year one of the books has a day in, the latest first
export const yearsOf = (books: Book[], daysOf: DaysOf) =>
  [
    ...new Set(books.flatMap((book) => daysOf(book).map((day) => day.year))),
  ].sort((a, b) => b - a);

// The books with a day in each month of `year`, January first: a book in
// each month it has one in
export function byMonth(books: Book[], year: number, daysOf: DaysOf) {
  const months: Book[][] = Array.from({ length: 12 }, () => []);
  for (const book of books)
    for (const day of daysOf(book))
      if (day.year === year) months[day.month].push(book);
  return months;
}

// The months of `year` that have been, or begun: all of them, for a year
// that's over
export function monthsSoFar(year: number, today = new Date()) {
  if (year < today.getFullYear()) return 12;
  return year === today.getFullYear() ? today.getMonth() + 1 : 0;
}

// The books by how they came to the reader (bought, a gift, …), the most
// first, those told in their own words counted as another way; and how
// many say how they came at all
export function byArrival(books: Book[]) {
  const found = byOption(books, ways, (book) => {
    const how = book.copy?.acquired?.how;
    if (!how) return undefined;
    return ways.some((way) => way.value === how) ? how : ways.at(-1)!.value;
  });
  found.rows.sort((a, b) => b.books.length - a.books.length);
  return found;
}
