import type { Book } from '@/entities/book/types';
import { BookGrid, type CardSize, type Paging } from '@/widgets/book-grid';
import { BookList } from './BookList';

// Books on the shelves as the reader chose to see them: as covers, in the
// grid (`size`, the covers' size), or else as rows, in the list
export function ShelfBooks({
  books,
  size,
  columns,
  rise,
  faded,
  paging,
  start,
}: {
  books: Book[];
  size?: CardSize;
  columns: boolean;
  rise: boolean;
  faded: (book: Book) => boolean;
  paging?: Paging;
  // The grid's covers from the left rather than centred (on a sheet, say)
  start?: boolean;
}) {
  return size ? (
    <BookGrid
      books={books}
      size={size}
      rise={rise}
      faded={faded}
      paging={paging}
      start={start}
    />
  ) : (
    <BookList
      books={books}
      columns={columns}
      rise={rise}
      faded={faded}
      paging={paging}
    />
  );
}
