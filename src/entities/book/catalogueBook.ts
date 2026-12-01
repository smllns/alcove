import { paths } from '@/shared/config/paths';
import { inCatalogue, isReadersOwn } from '@/shared/lib/workKeys';
import type { AddBookState, Book, CatalogueWork } from './types';

const PREFIX = 'work-';

// A work from the catalogue as a book, for its page: what the catalogue
// says of it (or, one typed in by hand, all the reader said of it), and
// none of a reader's own (no copy, no lists of theirs); one in a list,
// made when it was put in
export const catalogueBook = (work: CatalogueWork): Book => ({
  id: PREFIX + work.workKey,
  title: work.title,
  subtitle: work.subtitle,
  authors: work.authors,
  isbn: work.isbn,
  firstPublishedYear: work.firstPublishYear,
  averageRating: work.averageRating,
  ...work.details,
  cover:
    work.details?.cover ??
    (work.coverUrl ? { url: work.coverUrl, source: 'openlibrary' } : undefined),
  // Only one the catalogue knows points to it
  openLibrary: inCatalogue(work.workKey) ? { work: work.workKey } : undefined,
  createdAt: work.addedAt ?? '',
  updatedAt: '',
});

// The work a book stands for, when it's one from the catalogue (above)
// rather than the reader's own; as the catalogue had it, for its page
export const workOfBook = (book: Book): CatalogueWork | undefined =>
  book.id.startsWith(PREFIX)
    ? {
        workKey: book.id.slice(PREFIX.length),
        title: book.title,
        subtitle: book.subtitle,
        authors: book.authors,
        firstPublishYear: book.firstPublishedYear,
        coverUrl: book.cover?.url,
        editionCount: 0,
        averageRating: book.averageRating,
        addedAt: book.createdAt || undefined,
        isbn: book.isbn,
      }
    : undefined;

// The key anyone may open a book's page by, signed in or not: the
// catalogue's work, or the reader's own book as alcove has it (book-…, as
// the server's workKeyOf makes it); none for one typed in by hand, which
// only its list knows
export const publicWorkKey = (book: Book): string | undefined => {
  const work = workOfBook(book);
  if (!work) return book.openLibrary?.work ?? `book-${book.id}`;
  return inCatalogue(work.workKey) || isReadersOwn(work.workKey)
    ? work.workKey
    : undefined;
};

// A book another reader has (on their page, in the feed) as a work from the
// catalogue, to open it by: one the catalogue doesn't know opens what's
// known of it here
export const asWork = (book: {
  workKey: string;
  title: string;
  authors: string[];
  coverUrl?: string;
  firstPublishedYear?: number;
}): CatalogueWork => ({
  workKey: book.workKey,
  title: book.title,
  authors: book.authors,
  coverUrl: book.coverUrl,
  firstPublishYear: book.firstPublishedYear,
  editionCount: 0,
});

// Where a book opens: the reader's own copy (`ownId`), if they have one,
// or else its page as a work from the catalogue, handed what's known of it
export const bookOrWorkLink = (
  ownId: string | undefined,
  work: CatalogueWork,
) =>
  ownId
    ? { to: paths.book(ownId), state: undefined }
    : {
        to: paths.work(work.workKey),
        state: { work } satisfies AddBookState,
      };
