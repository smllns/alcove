import { Outlet } from 'react-router';
import { useSameWriters } from '@/entities/book/sameWriters';
import { useAuth } from '@/features/auth';
import { MarkingHost } from '@/features/mark-reading';
import { useOfflineCopy } from './useOfflineCopy';

// Around the signed-in pages: the writers on the reader's shelves known as
// one however their names are written (useSameWriters), what's worked out
// of writers worked out again as more of that's known (useWritersKnown);
// the reader's library kept on the device for when it's offline; and the
// sheet any book of theirs opens to mark where they are with it
export function SignedIn() {
  useSameWriters();
  useOfflineCopy(useAuth().user?.id);
  return (
    <MarkingHost>
      <Outlet />
    </MarkingHost>
  );
}
