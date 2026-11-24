import type { Book } from '@/entities/book/types';
import { counted } from '@/shared/lib/plural';
import { TitledSection } from '@/shared/ui/TitledSection';
import { BookGrid, type CardSize } from '@/widgets/book-grid';
import { BookList } from './BookList';

// The books the reader is reading now, first on the shelves and apart
// from the rest: on a sheet of their own, under a heading in the colour
// being read has everywhere, as covers or rows like the shelves under it
export function ReadingNowShelf({
  books,
  size,
  columns,
  rise,
  faded,
}: {
  books: Book[];
  // The covers' size, in the grid; rows, in the list
  size?: CardSize;
  columns: boolean;
  rise: boolean;
  faded: (book: Book) => boolean;
}) {
  return (
    <div className='mb-12 rounded-[28px] border border-line/60 bg-surface/45 px-4 pb-6 pt-5 sm:mb-16 sm:px-8 sm:pb-9 sm:pt-7'>
      <TitledSection
        title='Reading now'
        aside={
          <span className='flex items-center gap-2 text-xs text-muted'>
            <span aria-hidden className='size-2 rounded-full bg-(--reading)' />
            {counted(books.length, 'book')}
          </span>
        }
      >
        {size ? (
          <BookGrid books={books} size={size} rise={rise} faded={faded} start />
        ) : (
          <BookList books={books} columns={columns} rise={rise} faded={faded} />
        )}
      </TitledSection>
    </div>
  );
}
