import { publicWorkKey } from '@/entities/book/catalogueBook';
import type { Book } from '@/entities/book/types';
import { paths } from '@/shared/config/paths';
import { ShareButton } from '@/shared/ui/ShareButton';

// A book's page handed on, at the address anyone may open it by (the
// catalogue's, or the reader's own book's); nothing for one typed in by
// hand, which has no such page
export function ShareBook({ book }: { book: Book }) {
  const key = publicWorkKey(book);
  if (!key) return null;
  return <ShareButton path={paths.work(key)} title={book.title} />;
}
