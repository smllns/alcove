import type { Book } from '@/entities/book/types';
import { useWriterBooks } from '@/entities/book/useWriterBooks';

// The reader's other books by this book's writer (useWriterBooks), and
// whether that's known yet
export function useTheirOthers(book: Book) {
  const { books, known } = useWriterBooks(book.authors[0]);
  return { others: books.filter((other) => other.id !== book.id), known };
}
