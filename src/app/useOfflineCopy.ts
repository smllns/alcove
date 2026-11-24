import { useEffect } from 'react';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import type { BooksPage } from '@/entities/book/api';
import { loadWholeShelf } from '@/entities/book/importQueries';
import { bookKeys } from '@/entities/book/queries';
import { warmDetector } from '@/features/scan-isbn';
import { keepQueries, queriesOf } from '@/shared/lib/offlineCopy';
import { HOVER } from '@/shared/lib/useMediaQuery';

// What's kept for offline: the whole shelf (and the books being read,
// shown first), the places and the lists
const KEPT = [bookKeys.shelf, bookKeys.reading, ['places'], ['lists']];
// A moment after the last change, kept; a while after opening, the rest
// made ready
const KEEP_AFTER_MS = 2000;
const READY_AFTER_MS = 8000;

// The reader's library kept on the device as it changes (offlineCopy), to
// open with when there's no connection: kept only once the whole shelf is
// in, and a while after the app opens, loaded whole if it isn't yet. On a
// phone, the barcode reader fetched ahead too, so a book can be looked up
// among the reader's own in a shop with no connection.
export function useOfflineCopy(userId: string | undefined) {
  const client = useQueryClient();
  useEffect(() => {
    if (!userId) return;
    const whole = () =>
      client.getQueryData<InfiniteData<BooksPage>>(bookKeys.shelf)?.pages.at(-1)
        ?.nextCursor === null;
    let keeping: number | undefined;
    const changes = client.getQueryCache().subscribe((event) => {
      if (event.type !== 'updated') return;
      const [kind] = event.query.queryKey;
      if (kind !== 'books' && kind !== 'places' && kind !== 'lists') return;
      window.clearTimeout(keeping);
      keeping = window.setTimeout(() => {
        if (whole()) void keepQueries(client, queriesOf(userId), KEPT);
      }, KEEP_AFTER_MS);
    });
    const ready = window.setTimeout(() => {
      if (!navigator.onLine) return;
      if (!whole()) void loadWholeShelf(client).catch(() => {});
      if (!matchMedia(HOVER).matches) warmDetector();
    }, READY_AFTER_MS);
    return () => {
      changes();
      window.clearTimeout(keeping);
      window.clearTimeout(ready);
    };
  }, [client, userId]);
}
