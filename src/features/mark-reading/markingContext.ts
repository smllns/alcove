import { createContext, useContext } from 'react';
import type { Book } from '@/entities/book/types';

// Opens the one sheet for marking where the reader is with a book
// (MarkingHost), kept apart from the book that opened it: marked read,
// a book being read moves off the Reading now shelf, and its card with
// it, while the sheet stays open
export const MarkingContext = createContext<((book: Book) => void) | null>(
  null,
);

export const useOpenMarking = () => useContext(MarkingContext);
