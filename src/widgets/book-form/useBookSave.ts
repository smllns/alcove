import type { RefObject } from 'react';
import { useAddBook, useUpdateBook } from '@/entities/book/queries';
import type { Book, CatalogueEdition, WantedBook } from '@/entities/book/types';
import { savedExtras } from './catalogue';
import type { DraftExtras, DraftFields } from './draft';
import { tidyLists, type DraftLists } from './entries';
import { toBookInput, wantedOf } from './toBookInput';

// A book kept without a copy: how it's saved, and what saving is called
export type WantedSave = {
  save: (book: WantedBook) => Promise<unknown>;
  label: string;
};

type BookSave = {
  editions: CatalogueEdition[];
  extras: DraftExtras;
  entries: DraftLists;
  setEntries: (entries: DraftLists) => void;
  editing?: Book;
  typed?: string;
  wanted?: WantedSave;
  // Set once the reader says yes, it's a second copy of a book they have
  anotherCopy: RefObject<boolean>;
  onSaved: () => void;
};

// Saving the form: its lists tidied first (so errors count what's shown),
// then kept as a wanted book, the book being changed, or a new one
export function useBookSave({
  editions,
  extras,
  entries,
  setEntries,
  editing,
  typed,
  wanted,
  anotherCopy,
  onSaved,
}: BookSave) {
  const addBook = useAddBook();
  const updateBook = useUpdateBook();

  const save = async (values: DraftFields) => {
    const tidied = tidyLists(entries);
    setEntries(tidied);
    const input = toBookInput(
      values,
      savedExtras(editions, extras, values),
      tidied,
    );
    if (wanted) {
      await wanted.save(wantedOf(input));
    } else if (editing) {
      await updateBook.mutateAsync({
        id: editing.id,
        // Free text from before places existed, which the form no
        // longer shows, so isn't lost
        input: {
          ...input,
          copy: input.copy && {
            ...input.copy,
            location: editing.copy?.location,
          },
        },
      });
    } else {
      await addBook.mutateAsync({
        ...input,
        anotherCopy: anotherCopy.current,
        typed,
      });
    }
    onSaved();
  };

  return { save, addError: addBook.error };
}
