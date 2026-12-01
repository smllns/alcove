import type { Book } from '@/entities/book/types';
import { counted } from '@/shared/lib/plural';
import { BarAction } from '@/shared/ui/FloatingBar';
import { PickingBar, type Arranging } from '@/features/move-books';

// How many books were taken out, and the way to put them back
type Taken = { count: number; undo: () => void };

// Floating at the foot of the screen while a list's being changed: how
// many of its books are picked, and a way to take them out of it (off the
// list, not the shelves); once taken out, how many, and a way to put them
// back as they were
export function ListBar({
  picking,
  books,
  onTakeOut,
}: {
  picking: Arranging;
  // Every book in the list, the picked ones among them
  books: Book[];
  // Takes them out, giving back the way to put them back
  onTakeOut: (books: Book[]) => () => void;
}) {
  const picked = books.filter((book) => picking.picked.has(book.id));

  // Nothing to pick in a list with nothing in it (one just begun, say)
  return (
    <PickingBar<Taken>
      picking={picking}
      on={picking.on && books.length > 0}
      count={picked.length}
      said={(taken) => (
        // One line, however narrow: shorter on a phone
        <span className='min-w-0 truncate'>
          <span className='max-sm:hidden'>{counted(taken.count, 'book')}</span>
          <span className='sm:hidden'>{taken.count}</span> removed
        </span>
      )}
      onUndo={(taken) => taken.undo()}
      action={(tell) => (
        <BarAction
          disabled={!picked.length}
          onClick={() => {
            picking.clear();
            tell({ count: picked.length, undo: onTakeOut(picked) });
          }}
        >
          Remove
        </BarAction>
      )}
    />
  );
}
