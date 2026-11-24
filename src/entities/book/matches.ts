import { writerKey } from './writers';
import type { Book } from './types';

// Text as search compares it: lower case and without accents, so "exupery"
// finds Exupéry and "ежик" finds Ёжик. Й is a letter of its own, not an и
// with a mark, so it's kept.
export const searchable = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^й]+/g, (part) => part.normalize('NFD').replace(/\p{M}/gu, ''));

// A book's ISBN as a barcode reads it, whatever way it was written: its
// figures alone ("978-5-90714-388-3"), and an old ten-figure one as the
// thirteen it's become ("0571081789" is 9780571081783)
function isbnForms(isbn: string | undefined) {
  const figures = isbn?.replace(/[^\dXx]/g, '').toUpperCase();
  if (!figures) return [];
  if (figures.length !== 10) return [figures];
  const twelve = `978${figures.slice(0, 9)}`;
  const sum = [...twelve].reduce(
    (total, figure, i) => total + Number(figure) * (i % 2 ? 3 : 1),
    0,
  );
  return [figures, twelve + ((10 - (sum % 10)) % 10)];
}

// Everything about a book a search looks in, run together. Worked out once
// per book, not on every keystroke.
const haystacks = new WeakMap<Book, string>();
const haystack = (book: Book) => {
  const known = haystacks.get(book);
  if (known !== undefined) return known;
  const text = searchable(
    [
      book.title,
      book.subtitle,
      ...book.authors,
      book.originalTitle,
      ...(book.translators ?? []),
      book.series?.name,
      book.isbn,
      ...isbnForms(book.isbn),
    ]
      .filter(Boolean)
      .join(' \u0000 '),
  );
  haystacks.set(book, text);
  return text;
};

// Whether every word of `query` turns up somewhere in the book (its title,
// authors, series…), in any order: "tartt secret" finds The Secret History
export function bookMatches(book: Book, query: string) {
  const words = searchable(query).split(/\s+/).filter(Boolean);
  const text = haystack(book);
  return words.every((word) => text.includes(word));
}

// A title compared without case, accents, punctuation or what follows a
// colon or a bracket, in any alphabet: "Mules and Men (P.S.)" is "Mules
// and Men", "Книга мёртвых" is "Книга мертвых"
export const titleKey = (title: string) =>
  searchable(title.split(/[:(]/)[0]).replace(/[^\p{L}\p{N}]/gu, '');

// A book as two readers' copies of it are told to be the same when the
// catalogue doesn't say: its title and its first writer, however written
export const sameBookKey = (title: string, authors: string[]) =>
  `${titleKey(title)}|${writerKey(authors[0] ?? '')}`;
