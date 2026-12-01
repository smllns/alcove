import type { Book, SimilarBook } from '@/entities/book/types';

// One of the reader's own books, to sit in a row of books (BookRow), where
// it opens its own page
export const asRowBook = (book: Book): SimilarBook => ({
  workKey: book.openLibrary?.work ?? book.id,
  title: book.title,
  authors: book.authors,
  coverUrl: book.cover?.url,
  editionCount: 1,
  bookId: book.id,
  rating: book.copy?.rating,
});
