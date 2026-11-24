import { useEditCopy } from '@/entities/book/queries';
import type { Book } from '@/entities/book/types';
import { PageField } from '@/features/mark-reading';
import { FormError } from '@/shared/ui/FormError';

// How far the reader has got with a book they're reading, changed right
// here (PageField). Nothing for a book not being read.
export function ReadingProgress({ book }: { book: Book }) {
  const { save, pending, error } = useEditCopy(book);
  if (book.copy?.reading !== 'reading') return null;
  return (
    <section aria-label='How far you’ve read'>
      <PageField
        page={pending ? pending.progress : book.copy.progress}
        pages={book.pages}
        onChange={(progress) => save({ progress })}
      />
      <FormError message={error} small className='mt-2' />
    </section>
  );
}
