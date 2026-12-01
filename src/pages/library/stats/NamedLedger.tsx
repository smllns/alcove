import type { ReactNode } from 'react';
import type { Tally } from '@/entities/book/tallies';
import type { Book } from '@/entities/book/types';
import { cn } from '@/shared/lib/cn';
import {
  BooksDrawer,
  HoverBooks,
  useBooksDrawer,
  type GroupPage,
} from '@/widgets/book-cards';
import { LedgerWithMore } from './Ledger';

// A ledger of things counted by name (authors, languages), each line its
// name (`named`, if not as it's counted) and how many books, a small
// drawing `after` the number if there is one; a line's books open as a
// month's do (HoverBooks), in a card over it or in a drawer, with its own
// page (`pageOf`), if it has one
export function NamedLedger<T extends Tally>({
  items,
  noun,
  named = (item) => item.name,
  pageOf,
  after,
}: {
  items: T[];
  noun: string;
  named?: (item: T) => string;
  pageOf?: (item: T) => GroupPage;
  after?: (item: T, fine: boolean) => ReactNode;
}) {
  const drawer = useBooksDrawer();
  const open = (item: T) =>
    drawer.show(named(item), item.books, pageOf?.(item));
  return (
    <>
      <LedgerWithMore
        items={items}
        noun={noun}
        hover={drawer.hover}
        onOpen={open}
        named={named}
        pageOf={pageOf}
        row={(item, fine) => (
          <LedgerRow
            key={item.name}
            name={named(item)}
            value={item.books.length}
            fine={fine}
            books={item.books}
            hover={drawer.hover}
            onOpen={() => open(item)}
            page={pageOf?.(item)}
            after={after?.(item, fine)}
          />
        )}
      />
      <BooksDrawer {...drawer} />
    </>
  );
}

// One line of it: `after` the number, a small drawing of what's counted;
// `fine`, smaller and closer, for the lines opened out. Its `books` open
// as a month's do (HoverBooks): pointed at, in a card over the line;
// tapped, in a drawer (`onOpen`); its own `page`, if it has one, a click
// away.
function LedgerRow({
  name,
  value,
  after,
  fine = false,
  books,
  hover,
  onOpen,
  page,
}: {
  name: string;
  value: ReactNode;
  after?: ReactNode;
  fine?: boolean;
  books: Book[];
  hover: boolean;
  onOpen: () => void;
  page?: GroupPage;
}) {
  const text = fine ? 'text-sm text-ink-soft' : 'text-lg';
  const line = (
    <span
      className={cn(
        'flex items-baseline gap-2 text-left',
        fine ? 'py-[3px]' : 'py-2',
      )}
    >
      <span className={cn('min-w-0 truncate font-serif', text)}>{name}</span>
      <span aria-hidden className='stats-dots' />
      <span className={cn('shrink-0 font-serif', text)}>{value}</span>
      {after}
    </span>
  );
  return (
    <li>
      <HoverBooks
        heading={name}
        books={books}
        hover={hover}
        onOpen={onOpen}
        page={page}
      >
        {line}
      </HoverBooks>
    </li>
  );
}
