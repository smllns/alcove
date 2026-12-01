import { Outlet } from 'react-router';
import { useSameWriters } from '@/entities/book/sameWriters';
import { useAuth } from '@/entities/user/useAuth';
import { JoinHost } from '@/features/auth';
import { MarkingHost } from '@/features/mark-reading';
import { useOfflineCopy } from './useOfflineCopy';

// Around the library's pages, a reader's own and those a guest may look at
// too (a book, a writer, a reader's page): the writers on the reader's
// shelves known as one however their names are written (useSameWriters),
// the reader's library kept on the device for when it's offline, the
// sheet any book of theirs opens to mark where they are with it, and, for
// a guest, the ask to join that anything they'd do opens. Nothing until
// it's known who's here, so neither sees the other's page first.
export function LibraryPages() {
  const { status, user } = useAuth();
  useSameWriters();
  useOfflineCopy(user?.id);
  if (status === 'loading') return null;
  return (
    <JoinHost>
      <MarkingHost>
        <Outlet />
      </MarkingHost>
    </JoinHost>
  );
}
