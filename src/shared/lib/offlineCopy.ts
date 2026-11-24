import type { QueryClient, QueryKey } from '@tanstack/react-query';

// What's kept on the device for when it's offline (IndexedDB, as there may
// be thousands of books): what the app last had of some of its queries,
// and who was signed in, to open with when the server can't be reached.
// Only ever read back then; online, everything is asked for afresh.

const DB = 'alcove-offline';
const STORE = 'kept';

let opened: Promise<IDBDatabase> | undefined;
const db = () =>
  (opened ??= new Promise((done, failed) => {
    const asked = indexedDB.open(DB, 1);
    asked.onupgradeneeded = () => asked.result.createObjectStore(STORE);
    asked.onsuccess = () => done(asked.result);
    asked.onerror = () => failed(asked.error);
  }));

// One step on the store, done once it's done
async function step<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest,
) {
  const store = (await db()).transaction(STORE, mode).objectStore(STORE);
  return new Promise<T>((done, failed) => {
    const asked = run(store);
    asked.onsuccess = () => done(asked.result as T);
    asked.onerror = () => failed(asked.error);
  });
}

export const keep = (key: string, value: unknown) =>
  step('readwrite', (store) => store.put(value, key)).catch(() => {});

export const kept = <T>(key: string) =>
  step<T | undefined>('readonly', (store) => store.get(key)).catch(
    () => undefined,
  );

// Everything kept let go of (on signing out, for the next person here)
export const forgetKept = () =>
  step('readwrite', (store) => store.clear()).catch(() => {});

// Where a reader's queries are kept, and who was signed in last
export const queriesOf = (userId: string) => `queries:${userId}`;
export const KEPT_USER = 'user';

type Kept = { key: QueryKey; data: unknown }[];

// What `client` has now of the queries `keys`, kept under `name`
export const keepQueries = (
  client: QueryClient,
  name: string,
  keys: QueryKey[],
) =>
  keep(
    name,
    keys.flatMap((key) => {
      const data = client.getQueryData(key);
      return data === undefined ? [] : [{ key, data }];
    }) satisfies Kept,
  );

// Those put back into `client`, as if just asked for
export async function restoreQueries(client: QueryClient, name: string) {
  for (const { key, data } of (await kept<Kept>(name)) ?? [])
    client.setQueryData(key, data);
}
