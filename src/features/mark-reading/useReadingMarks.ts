import { useState } from 'react';
import { useEditCopy } from '@/entities/book/queries';
import type { Book, CopyDetails } from '@/entities/book/types';

// The reader's copy as it's being changed, a mark at a time, each kept as
// it's made: every change sent with all the ones before it, so one sent
// before the last has come back isn't undone by it
export function useReadingMarks(book: Book) {
  const { save, error } = useEditCopy(book);
  const [changed, setChanged] = useState<Partial<CopyDetails>>({});
  return {
    copy: { ...book.copy, ...changed },
    change: (next: Partial<CopyDetails>) => {
      const all = { ...changed, ...next };
      setChanged(all);
      save(all);
    },
    error,
  };
}
