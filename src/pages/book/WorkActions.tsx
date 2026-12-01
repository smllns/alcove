import { Pencil } from 'lucide-react';
import type { Book, CatalogueWork } from '@/entities/book/types';
import { paths } from '@/shared/config/paths';
import { isTyped } from '@/shared/lib/workKeys';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { AddToList } from './AddToList';
import { AddWork } from './AddWork';
import { ShareBook } from './ShareBook';
import { WantToRead } from './WantToRead';

// What the reader can do with a book that isn't theirs: add it, change
// one they typed in by hand, mark it to read next, and, one the catalogue
// knows, put it in a list; and hand it on
export function WorkActions({
  book,
  work,
  catalogued,
}: {
  book: Book;
  work: CatalogueWork;
  catalogued: boolean;
}) {
  return (
    <>
      <AddWork work={work} />
      {work.details && isTyped(work.workKey) && (
        <ButtonLink to={paths.editWork(work.workKey)} variant='pill'>
          <Pencil size={14} />
          Edit
        </ButtonLink>
      )}
      <WantToRead book={book} />
      {catalogued && <AddToList book={book} />}
      <ShareBook book={book} />
    </>
  );
}
