import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { showOwnChanges } from '@/entities/reader/queries';
import * as userApi from '@/entities/user/api';
import { turnPushOff } from '@/entities/user/push';
import type { User } from '@/entities/user/types';
import { ApiError } from '@/shared/api/http';
import {
  forgetKept,
  keep,
  kept,
  KEPT_USER,
  queriesOf,
  restoreQueries,
} from '@/shared/lib/offlineCopy';
import { setSignedIn } from '@/shared/lib/session';
import { keepFor } from '@/shared/lib/storage';
import { AuthContext, type AuthState } from '@/entities/user/AuthContext';

const guest: AuthState = { status: 'guest', user: null };

// Signed in, the browser's preferences (shared/lib/storage) are theirs,
// and who they are is kept for opening with offline (offlineCopy)
const signedIn = (user: User): AuthState => {
  keepFor(user.id);
  void keep(KEPT_USER, user);
  return { status: 'signed-in', user };
};

// Opening with no connection: the reader last signed in here, with their
// library as it was kept (app/useOfflineCopy); a guest when nobody was
async function offlineState(client: QueryClient): Promise<AuthState> {
  const user = await kept<User>(KEPT_USER);
  if (!user) return guest;
  await restoreQueries(client, queriesOf(user.id));
  return signedIn(user);
}

// Knows who's signed in. Asks the server once on load; login, register and
// logout keep it up to date after that.
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({
    status: 'loading',
    user: null,
  });

  // Told on to what asks for a reader's own things (shared/lib/session)
  useLayoutEffect(() => setSignedIn(state.status === 'signed-in'), [state]);

  useEffect(() => {
    let cancelled = false;
    userApi
      .fetchCurrentUser()
      .then((user) => !cancelled && setState(user ? signedIn(user) : guest))
      // Server unreachable: offline, as it was last kept here; else a guest,
      // forms showing the real error
      .catch(async (err: unknown) => {
        const offline = err instanceof ApiError && err.status === 0;
        const next = offline ? await offlineState(queryClient) : guest;
        if (!cancelled) setState(next);
      });
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  const login = useCallback(async (input: userApi.LoginInput) => {
    const user = await userApi.login(input);
    setState(signedIn(user));
    return user;
  }, []);

  const register = useCallback(async (input: userApi.RegisterInput) => {
    const user = await userApi.register(input);
    setState(signedIn(user));
    return user;
  }, []);

  // Signing out drops every cached answer, so the next person on this
  // browser never glimpses someone else's shelves
  const becomeGuest = useCallback(() => {
    queryClient.clear();
    keepFor('');
    setState(guest);
  }, [queryClient]);

  const logout = useCallback(async () => {
    // This device no longer told what's for them
    await turnPushOff().catch(() => {});
    await userApi.logout();
    await forgetKept();
    becomeGuest();
  }, [becomeGuest]);

  // The reader changed (their name, what they say of themselves, their
  // photo, who sees what): their own page shows it at once
  const replaceUser = useCallback(
    (user: User) => {
      setState(signedIn(user));
      if (user.username)
        showOwnChanges(queryClient, { ...user, username: user.username });
    },
    [queryClient],
  );
  const forgetUser = useCallback(() => {
    void forgetKept();
    becomeGuest();
  }, [becomeGuest]);

  const value = useMemo(
    () => ({ ...state, login, register, logout, replaceUser, forgetUser }),
    [state, login, register, logout, replaceUser, forgetUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
