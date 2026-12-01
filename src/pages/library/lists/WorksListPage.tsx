import { booksByWork } from '@/entities/book/booksByWork';
import type { ReactNode } from 'react';
import { catalogueBook, workOfBook } from '@/entities/book/catalogueBook';
import type { CatalogueWork } from '@/entities/book/types';
import { useAllBooks } from '@/entities/book/useShelf';
import { counted } from '@/shared/lib/plural';
import { FormError } from '@/shared/ui/FormError';
import { ShareButton } from '@/shared/ui/ShareButton';
import { ShelfOrderMenu } from '@/widgets/book-order';
import { ListFrame } from './ListFrame';
import { ListAbout } from './ListAbout';
import { ListLamp } from './ListLamp';
import { ListSearch, NoneFound } from './ListSearch';
import { useWorkOrder } from '@/widgets/book-order';
import { useListSearch } from '@/widgets/book-search';
import {
  WorkGrid,
  WorkGridSkeleton,
  type MoreWorks,
} from '@/widgets/book-grid';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { useSignedIn } from '@/shared/lib/session';

// A list of books from the catalogue opened (one every reader sees,
// another reader's, one made on Open Library): its pile by a measure, how
// many of its books are on the reader's shelves marked in gold, and its
// books' covers, a book in it found by its title or writer, and what its
// maker says of it, if anything; its books in the order its maker put
// them in, or ordered otherwise as the reader's own are. `total`: how
// many it holds, when not all are here yet (`more` brings the next). Kept
// or handed on from under its pile (`actions`, ShareButton).
// While it's `loading`, drawn bare, its books' places held (ListFrame).
export function WorksListPage({
  lightKey,
  eyebrow,
  name,
  description,
  works,
  total = works.length,
  more,
  loading = false,
  error,
  actions,
  sharedAt,
}: {
  lightKey: string;
  eyebrow: string;
  name: string;
  // What's said about it, if anything
  description?: string;
  works: CatalogueWork[];
  total?: number;
  more?: MoreWorks;
  loading?: boolean;
  // Why it didn't load, if it didn't, said in its place
  error?: Error | null;
  // Ways to do something with it (keep it, say), under its pile
  actions?: ReactNode;
  // The address anyone may open it at, to hand it on by, beside those
  sharedAt: string;
}) {
  usePageTitle(name);
  const signedIn = useSignedIn();
  const owned = booksByWork(useAllBooks().all);
  const books = works.map(catalogueBook);
  const mine = works.filter((work) => owned.has(work.workKey)).length;
  const search = useListSearch(works, catalogueBook);
  // Ordered as books, the reader's stars on those they have
  const order = useWorkOrder(works, owned, 'made');
  const shown = order.sort(search.found);

  return (
    <ListFrame
      lightKey={lightKey}
      eyebrow={eyebrow}
      title={name}
      about={description && <ListAbout text={description} />}
      line={[
        counted(total, 'book'),
        // A guest has no library for any to be in
        signedIn &&
          (mine ? `${mine} in your library` : 'none in your library yet'),
      ]
        .filter(Boolean)
        .join(' · ')}
      ruler={
        <ListLamp
          books={books}
          marked={(book) => owned.has(workOfBook(book)?.workKey ?? '')}
          label={signedIn ? 'in your library' : undefined}
          tone='var(--gold)'
          waiting={loading}
          total={total}
        />
      }
      search={<ListSearch search={search} books={books} className='w-full' />}
      order={works.length > 1 && <ShelfOrderMenu {...order.menu} />}
      waiting={
        error && (
          <FormError message={`This list didn’t load. ${error.message}`} />
        )
      }
      loading={loading}
      actions={
        !loading &&
        !error && (
          <div className='flex flex-wrap gap-2.5'>
            {actions}
            <ShareButton path={sharedAt} title={name} />
          </div>
        )
      }
    >
      {loading ? (
        <WorkGridSkeleton />
      ) : shown.length ? (
        <WorkGrid
          works={shown}
          owned={owned}
          more={search.asked ? undefined : more}
        />
      ) : (
        <NoneFound />
      )}
    </ListFrame>
  );
}
