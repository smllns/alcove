import type { Book } from '@/entities/book/types';
import { cn } from '@/shared/lib/cn';
import { labelClass } from '@/shared/ui/fieldStyles';
import { ArrangedSection } from './ArrangedSection';
import { ArrangeButton } from './ArrangeButton';
import { CoverShelf } from './CoverShelf';
import { ShelfSheet } from './ShelfSheet';

// The books in no place yet, face out on a sheet of their own as a shelf's
// are, to pick and put where they go as the books in a room are (Arrange,
// or a book held on). `found`: one looked for, picked out among them.
export function UnplacedShelf({
  books,
  found,
  className,
}: {
  books: Book[];
  found?: string;
  className?: string;
}) {
  return (
    <ArrangedSection
      books={books}
      found={found}
      ready
      className={cn('flex flex-col gap-4', className)}
    >
      <div className='flex min-h-10 items-center justify-between gap-4'>
        <p className={labelClass}>Not placed yet · {books.length}</p>
        <ArrangeButton />
      </div>
      <ShelfSheet>
        <CoverShelf books={books} />
      </ShelfSheet>
    </ArrangedSection>
  );
}
