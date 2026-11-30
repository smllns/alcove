import type { CSSProperties } from 'react';
import { useReader } from '@/entities/reader/queries';
import { callName } from '@/entities/user/types';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { counted } from '@/shared/lib/plural';
import { ArrowIcon } from '@/shared/ui/ArrowIcon';
import { Avatar } from '@/shared/ui/Avatar';
import { paperClass } from '@/shared/ui/surfaces';
import { tape, torn } from '@/shared/ui/tape';
import { TransitionLink } from '@/shared/ui/TransitionLink';

// Whose library the start page invites a look around
const SHOWN = 'smllns';

// An invitation to look around a reader's library before having one: a
// card of old paper taped on under the way in, a touch askew (straighter
// as it's pointed at), with their photo, whose it is, and what anyone may
// see of it (how many books, what they're reading), opening their page.
// There from the start, for the entrance to bring it in with the rest;
// what's said of them filled in as it comes, and the card gone if their
// page can't be had at all.
export function LookAround() {
  const reader = useReader(SHOWN);
  if (reader.isError) return null;
  const page = reader.data;
  const books = page?.counts.books;
  const reading = page?.books.find((book) => book.reading === 'reading');
  const line = [
    books != null && counted(books, 'book'),
    reading && `reading ${reading.title}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <TransitionLink
      to={paths.reader(SHOWN)}
      style={{ '--tilt': '-2deg' } as CSSProperties}
      className={cn(
        'hero-visit group pointer-events-auto relative mx-auto mt-10 flex w-fit max-w-full rotate-(--tilt) items-center gap-3.5 rounded-xs py-3.5 pl-4 pr-5 text-left transition-[rotate,translate,box-shadow] duration-500 ease-soft hover:-translate-y-0.5 hover:rotate-[-0.5deg] sm:mt-12',
        paperClass,
      )}
    >
      <span
        aria-hidden
        style={{ background: tape('var(--gold)'), clipPath: torn[2] }}
        className='absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2'
      />
      <Avatar
        name={page ? callName(page) : SHOWN}
        url={page?.avatarUrl}
        size='md'
      />
      <span className='min-w-0'>
        <span className='block text-xs font-medium uppercase tracking-[0.16em] text-ink-soft'>
          Look around a library
        </span>
        <span className='block font-serif text-lg leading-snug text-ink'>
          {page ? `${callName(page)}’s alcove` : 'A reader’s alcove'}
        </span>
        {line && (
          <span className='block truncate text-xs text-muted'>{line}</span>
        )}
      </span>
      <ArrowIcon size={16} />
    </TransitionLink>
  );
}
