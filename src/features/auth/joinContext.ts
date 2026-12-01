import { createContext, useContext } from 'react';
import { useAuth } from '@/entities/user/useAuth';

// Asks a guest to sign up (JoinHost), for what they meant to do: "follow
// Anna", "add this book to your library"
export const JoinContext = createContext<((what: string) => void) | null>(null);

// Something only a reader can do (`act`), done for one signed in; for a
// guest, the ask to join instead, saying what for. Whether it was let be
// done, for a link to go on or stop.
export function useMembersOnly() {
  const ask = useContext(JoinContext);
  const signedIn = useAuth().status === 'signed-in';
  return (what: string, act?: () => void) => {
    if (signedIn) act?.();
    else ask?.(what);
    return signedIn;
  };
}
