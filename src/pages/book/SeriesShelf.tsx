import { Check, Layers } from 'lucide-react';
import { useBooks } from '@/entities/book/queries';
import { everRead } from '@/entities/book/reads';
import { seriesSlots, type SeriesSlot } from '@/entities/book/seriesSlots';
import type { Book } from '@/entities/book/types';
import { BookCover } from '@/entities/book/ui/BookCover';
import { useShelf } from '@/entities/book/useShelf';
import { BookLink } from '@/features/open-book';
import { cn } from '@/shared/lib/cn';
import { Tooltip } from '@/shared/ui/Tooltip';

const coverClass = 'w-9 sm:w-10';

// The series a book is part of, said in words ("Book 3 of The Expanse")
// and laid out as a little shelf of it: the reader's books in it as
// covers, in order, opening their pages, a dashed place for each one they
// haven't got, this one lifted and ringed, and a tick under those read
export function SeriesShelf({ book }: { book: Book }) {
  const shelf = useShelf(useBooks(), '', true);
  const series = book.series;
  if (!series) return null;
  const slots = seriesSlots(book, shelf.all);
  const number = series.number;
  // The numbers of those the reader hasn't got
  const missing = slots.filter((slot) => !slot.book).map((slot) => slot.number);

  return (
    <section
      aria-label='The series'
      className='mt-6 flex flex-col gap-3 sm:mt-7'
    >
      <p className='flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft'>
        <Layers size={15} className='shrink-0 text-muted' />
        <span>
          {number !== undefined
            ? `Book ${number.toLocaleString('en')} of`
            : 'Part of'}{' '}
          <span className='font-serif text-base text-ink'>{series.name}</span>
        </span>
        {missing.length > 0 && (
          <span className='text-xs text-muted'>
            ·{' '}
            {missing.length === 1
              ? `book ${missing[0]} isn’t on your shelves`
              : `books ${missing.join(', ')} aren’t on your shelves`}
          </span>
        )}
      </p>
      {slots.length > 1 && (
        <ol className='flex flex-wrap items-start gap-2.5'>
          {slots.map((slot, i) => (
            <Place
              key={slot.book?.id ?? `gap-${i}`}
              slot={slot}
              here={slot.book?.id === book.id}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

// One place in the series: a cover (this book's, lifted and ringed, or
// another's, opening it), or, for one the reader hasn't got, its outline
// dashed in; its number under it, and a tick for one read
function Place({ slot, here }: { slot: SeriesSlot; here: boolean }) {
  const { book, number } = slot;
  const read = everRead(book?.copy);
  const label = number !== undefined ? `Book ${number}` : '';
  const under = (
    <span className='mt-1.5 flex items-center justify-center gap-0.5 text-[0.75rem] leading-none text-muted'>
      {number ?? '·'}
      {read && <Check size={11} className='text-(--read)' aria-label='read' />}
    </span>
  );
  if (!book)
    return (
      <li aria-label={`${label}, not on your shelves`}>
        <span
          className={cn(
            'block aspect-2/3 rounded-[3px] border border-dashed border-line',
            coverClass,
          )}
        />
        {under}
      </li>
    );
  const cover = (
    <BookCover
      title={book.title}
      author={book.authors[0]}
      url={book.cover?.url}
      size='S'
      // This book's own cover flies from the big one, not from here
      bookId={here ? undefined : book.id}
      className={cn(
        coverClass,
        'shadow-[0_6px_12px_-6px_rgb(var(--shade)/calc(0.5*var(--shade-k)))]',
        here
          ? '-translate-y-1 ring-2 ring-ink ring-offset-2 ring-offset-surface'
          : 'transition-transform duration-500 ease-soft group-hover:-translate-y-1',
      )}
    />
  );
  return (
    <li aria-current={here || undefined}>
      {here ? (
        cover
      ) : (
        <Tooltip label={book.title} long>
          <BookLink
            id={book.id}
            aria-label={[label, book.title].filter(Boolean).join(': ')}
            className='group block'
          >
            {cover}
          </BookLink>
        </Tooltip>
      )}
      {under}
    </li>
  );
}
