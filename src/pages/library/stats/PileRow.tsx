import type { ReactNode } from 'react';
import type { Book } from '@/entities/book/types';
import { BooksDrawer, HoverBooks, useBooksDrawer } from '@/widgets/book-cards';
import { Pile, PileCount } from './Pile';
import { drawnOf, pilesWidth } from './piles';

// A pile of the row: its books under its `name`, or a fold with nothing in
// it to open (no name)
type PileOf = { from: number; name?: string; books: Book[] };

// A row of piles (the decades', the lengths'), as wide as `width` piles,
// across columns as `columns` has them: each pile how many over it, its
// books opened to choose from as a month's are (HoverBooks), each with
// what `detail` says of it; under them their ruler (`children`), and under
// that the books at either end (`ends`)
export function PileRow({
  piles,
  width,
  columns,
  detail,
  thickness,
  ends,
  children,
}: {
  piles: PileOf[];
  width: number;
  columns: string;
  detail: (book: Book) => string;
  thickness?: (book: Book) => number;
  ends: ReactNode;
  children: ReactNode;
}) {
  const drawer = useBooksDrawer();
  return (
    <>
      <div style={{ maxWidth: pilesWidth(width) }}>
        <div
          className='grid items-end gap-x-1.5'
          style={{ gridTemplateColumns: columns }}
        >
          {piles.map(({ from, name, books }) =>
            name === undefined ? (
              <span key={from} />
            ) : (
              <HoverBooks
                key={from}
                heading={name}
                books={books}
                hover={drawer.hover}
                onOpen={() => drawer.show(name, books)}
                detail={detail}
                className='items-stretch'
                over={<PileCount count={books.length} />}
              >
                <Pile books={drawnOf(books)} thickness={thickness} />
              </HoverBooks>
            ),
          )}
        </div>
        {children}
      </div>
      <div className='mt-8'>{ends}</div>
      <BooksDrawer {...drawer} detail={detail} />
    </>
  );
}
