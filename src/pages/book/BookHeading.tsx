import type { Ref } from 'react';
import { nonPhysicalLabel } from '@/entities/book/nonPhysical';
import { titleLanguage } from '@/entities/book/languages';
import type { Book } from '@/entities/book/types';
import { readingState } from '@/entities/book/reading';
import { cn } from '@/shared/lib/cn';
import { PageTitle, Rise } from '@/shared/ui/PageHeading';
import { TapedLabel } from '@/shared/ui/TapedLabel';
import { AuthorByline } from './AuthorByline';
import { BookRatings } from './BookRatings';
import { loanLine } from './copyLines';
import { SeriesShelf } from './SeriesShelf';

// The book's title, who wrote it (with the first lines about them, and how
// many more of theirs the reader has: AuthorByline), and at a glance where the
// reader is with it: labels taped on for whether it's been read and
// whether it's out on loan (or how it was read, for one not on the
// shelves), and the ratings.
// `ref`: the title, to tell when it's been scrolled out of sight.
export function BookHeading({
  book,
  ref,
}: {
  book: Book;
  ref?: Ref<HTMLDivElement>;
}) {
  const reading = book.copy?.reading && readingState(book.copy.reading);
  const away = book.copy?.nonPhysical;
  const status = [away && nonPhysicalLabel(away), loanLine(book.copy)].filter(
    Boolean,
  );
  const tagged = Boolean(reading) || status.length > 0;

  return (
    <header
      className={cn(
        'flex flex-col',
        // Room on the right for the labels taped up in the corner
        tagged && 'sm:pr-44',
      )}
    >
      {tagged && (
        // Taped on in the sheet's top corner, level with the title; on a
        // phone, too narrow to share with it, under the author
        <Rise
          as='ul'
          aria-label='Where you are with it'
          delay={180}
          className='order-1 mt-6 flex flex-wrap items-start gap-x-5 gap-y-6 sm:absolute sm:right-10 sm:top-10 sm:mt-1 sm:flex-col sm:items-end'
        >
          {reading && (
            <li>
              <TapedLabel tone={reading.tone} tilt={-3}>
                {reading.badge}
              </TapedLabel>
            </li>
          )}
          {status.map((line) => (
            <li key={line}>
              <TapedLabel tone='var(--loan)' tilt={2} piece={1}>
                {line}
              </TapedLabel>
            </li>
          ))}
        </Rise>
      )}
      <div ref={ref}>
        <PageTitle
          rise={60}
          lang={titleLanguage(book)}
          className='font-medium text-balance'
        >
          {book.title}
        </PageTitle>
      </div>
      {book.subtitle && (
        <Rise
          as='p'
          delay={100}
          className='mt-3 font-serif text-xl leading-snug text-ink-soft italic sm:text-2xl'
        >
          {book.subtitle}
        </Rise>
      )}
      <AuthorByline book={book} />
      {book.series && (
        <Rise delay={160}>
          <SeriesShelf book={book} />
        </Rise>
      )}
      <Rise delay={220} className='order-2 mt-8'>
        <BookRatings book={book} />
      </Rise>
    </header>
  );
}
