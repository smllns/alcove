import type { ReactNode } from 'react';
import type { Book, CatalogueWork } from '@/entities/book/types';
import { BookLine } from '@/entities/book/ui/BookLine';
import { ownBookLine } from '@/entities/book/ui/ownBookLine';
import type { Reader } from '@/entities/user/types';
import { ReaderLine } from '@/entities/user/ui/ReaderLine';
import { cn } from '@/shared/lib/cn';

const rowClass =
  'group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors duration-300 ease-soft hover:bg-ink/6 focus-visible:bg-ink/6 focus-visible:outline-none';

// A row found, fading in as it comes, and saying what it does on the
// right as it's hovered (or all along, `noted`)
function Row({
  onClick,
  hint,
  noted = false,
  order,
  children,
}: {
  onClick?: () => void;
  hint?: string;
  noted?: boolean;
  // Its place in its section, so the rows come in one after another
  order: number;
  children: ReactNode;
}) {
  const inner = (
    <>
      <span className='flex min-w-0 flex-1 items-center gap-3'>{children}</span>
      {hint && (
        <span
          className={cn(
            'shrink-0 text-xs text-muted transition-opacity duration-300 ease-soft',
            !noted &&
              'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
          )}
        >
          {hint}
        </span>
      )}
    </>
  );
  return (
    <li
      className='animate-arrive'
      style={{ animationDelay: `${Math.min(order, 8) * 40}ms` }}
    >
      {onClick ? (
        <button type='button' onClick={onClick} className={rowClass}>
          {inner}
        </button>
      ) : (
        <div className='flex items-center gap-3 px-3 py-2'>{inner}</div>
      )}
    </li>
  );
}

// A row of something named: its round `mark`, its name and a line beneath
export function NamedRow({
  mark,
  name,
  detail,
  hint,
  order,
  onOpen,
}: {
  mark: ReactNode;
  name: string;
  detail: string;
  hint: string;
  order: number;
  onOpen: () => void;
}) {
  return (
    <Row onClick={onOpen} hint={hint} order={order}>
      {mark}
      <span className='min-w-0'>
        <span className='block truncate text-sm text-ink'>{name}</span>
        <span className='block truncate text-xs text-muted'>{detail}</span>
      </span>
    </Row>
  );
}

// One of the reader's own books; `action`, what choosing it does, said as
// it's hovered
export function OwnBookRow({
  book,
  order,
  onOpen,
  action = 'Open',
}: {
  book: Book;
  order: number;
  onOpen: () => void;
  action?: string;
}) {
  return (
    <Row onClick={onOpen} hint={action} order={order}>
      <BookLine size='sm' {...ownBookLine(book)} />
    </Row>
  );
}

// A book in the catalogue: its page, or the reader's own copy's if it's on
// the shelves
export function WorkRow({
  work,
  owned,
  order,
  onOpen,
  action = 'Open',
}: {
  work: CatalogueWork;
  owned: boolean;
  order: number;
  onOpen: () => void;
  action?: string;
}) {
  return (
    <Row
      onClick={onOpen}
      hint={owned ? 'On your shelves' : action}
      noted={owned}
      order={order}
    >
      <BookLine
        size='sm'
        title={work.title}
        byline={work.authors.slice(0, 2).join(', ') || 'Unknown author'}
        coverUrl={work.coverUrl}
        details={[work.firstPublishYear]}
      />
    </Row>
  );
}

// Another reader (or the reader themself), opening their page
export function ReaderRow({
  reader,
  order,
  onOpen,
}: {
  reader: Reader;
  order: number;
  onOpen: () => void;
}) {
  return (
    <Row
      onClick={onOpen}
      hint={reader.you ? 'You' : 'Their page'}
      noted={reader.you}
      order={order}
    >
      <ReaderLine reader={reader} />
    </Row>
  );
}
