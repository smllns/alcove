import { formatLabel } from '@/entities/book/formats';
import { pageLine, pageReached } from '@/entities/book/reading';
import type { Book } from '@/entities/book/types';
import { BookLine } from '@/entities/book/ui/BookLine';
import { cn } from '@/shared/lib/cn';
import { TransitionLink } from '@/shared/ui/TransitionLink';
import { publishedIn } from '@/widgets/book-order';
import { MarkReading } from '@/features/mark-reading';
import { BookLink } from '@/features/open-book';
import { RemoveBook } from '@/widgets/book-grid';

const linkClass = 'flex min-w-0 flex-1 items-center';

// One book in the list: a small cover, then its title, author and the odd
// detail (how far the reader's got, while they're reading it), opening the
// book's page (with a way to mark where the reader is with it beside), or
// `opens`, where else it's to lead
export function BookRow({
  book,
  size = 'md',
  opens,
}: {
  book: Book;
  size?: 'md' | 'lg';
  opens?: string;
}) {
  const author = book.authors.join(', ');
  const page = pageReached(book);
  const details = [
    page && pageLine(page, book.pages),
    publishedIn(book),
    book.format && formatLabel(book.format),
  ];
  const line = (
    <BookLine
      size={size}
      title={book.title}
      byline={author}
      coverUrl={book.cover?.url}
      bookId={book.id}
      details={details}
      rating={book.copy?.rating}
    />
  );

  return (
    <article
      className={cn(
        // Hovered, the row lifts into a card of its own
        'group flex items-center gap-4 rounded-2xl p-2.5 ring-1 ring-transparent transition-[background-color,box-shadow] duration-500 ease-soft hover:bg-surface/90 hover:shadow-[0_16px_34px_-22px_rgba(40,28,14,0.5)] hover:ring-line/70 dark:hover:bg-ink/6 dark:hover:shadow-[0_16px_34px_-20px_rgba(0,0,0,0.7)]',
        size === 'lg' && 'sm:p-3.5',
      )}
    >
      {opens ? (
        <TransitionLink to={opens} className={linkClass}>
          {line}
        </TransitionLink>
      ) : (
        <BookLink id={book.id} className={linkClass}>
          {line}
        </BookLink>
      )}
      {!opens && <MarkReading book={book} className='shrink-0' />}
      <RemoveBook book={book} className='shrink-0' />
    </article>
  );
}
