import { useSyncExternalStore } from 'react';

// Whether a reader is signed in, as the app knows it (features/auth tells
// it here), for what asks only for a reader's own things (their shelves,
// lists, feed) to wait for one: a guest looking around has none, and the
// server would only turn them away
let signedIn = false;
const listeners = new Set<() => void>();

export function setSignedIn(now: boolean) {
  if (now === signedIn) return;
  signedIn = now;
  for (const listener of listeners) listener();
}

const listen = (changed: () => void) => {
  listeners.add(changed);
  return () => listeners.delete(changed);
};

export const useSignedIn = () =>
  useSyncExternalStore(
    listen,
    () => signedIn,
    () => false,
  );
