import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import {
  changeListWorks,
  changeTyped,
  putTyped,
  createList,
  deleteList,
  fetchLists,
  changeList,
  importWanted,
  WANTED_BATCH,
  type ListChange,
  type WantedEntry,
  type WorksChange,
} from './api';
import { inBatches } from '@/shared/lib/inBatches';
import type { BookList, Lists } from './types';
import { useSignedIn } from '@/shared/lib/session';

export const listKeys = { all: ['lists'] as const };

// Asked afresh when a list is made, and when a book changes
// (entities/book/queries), which is when how many each holds can change
export const useLists = () =>
  useQuery({
    queryKey: listKeys.all,
    queryFn: fetchLists,
    staleTime: Infinity,
    enabled: useSignedIn(),
  });

export function useCreateList() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createList,
    onSuccess: ({ lists, counts }) =>
      client.setQueryData<Lists>(listKeys.all, { lists, counts }),
  });
}

// One list changed in what's kept of them all, at once, before the server
// answers
function patchList(
  client: QueryClient,
  id: string,
  change: (list: BookList) => BookList,
) {
  void client.cancelQueries({ queryKey: listKeys.all });
  client.setQueryData<Lists>(
    listKeys.all,
    (data) =>
      data && {
        ...data,
        lists: data.lists.map((list) => (list.id === id ? change(list) : list)),
      },
  );
}

// Called by its new name, or made public or private, at once; as it was
// again if the server won't have it (another list's called that, say)
export function useChangeList() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: changeList,
    onMutate: ({ id, ...change }: ListChange) => {
      const was = client.getQueryData<Lists>(listKeys.all);
      patchList(client, id, (list) => ({ ...list, ...change }));
      return { was };
    },
    onError: (_, __, context) =>
      context?.was && client.setQueryData<Lists>(listKeys.all, context.was),
    onSuccess: (lists) => client.setQueryData<Lists>(listKeys.all, lists),
  });
}

// Gone, and out of every book it held: those asked afresh too
export function useDeleteList() {
  const client = useQueryClient();
  return useListsAfter(
    deleteList,
    () => void client.invalidateQueries({ queryKey: ['books'] }),
  );
}

// Books wanted, brought over batch after batch, how far it's got told as
// it goes (`onBatch`); the lists, and the shelf (a copy marked as wanted),
// asked afresh once they're in
export function useImportWanted() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      books,
      importId,
      onBatch,
    }: {
      books: WantedEntry[];
      importId: string;
      onBatch: (done: number) => void;
    }) =>
      inBatches(
        books,
        WANTED_BATCH,
        (batch) => importWanted(batch, importId),
        onBatch,
      ),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['books'] });
      return client.invalidateQueries({ queryKey: ['lists'] });
    },
  });
}

// Books from the catalogue put in a list or taken out: changed in it at
// once, the server told after, and its answer taken once the last of a
// run of changes is done
export function useChangeListWorks() {
  const client = useQueryClient();
  const mutationKey = ['lists', 'works'];
  return useMutation({
    mutationKey,
    mutationFn: changeListWorks,
    onMutate: ({ id, add = [], remove = [] }: WorksChange) => {
      const out = new Set([...remove, ...add.map((work) => work.workKey)]);
      patchList(client, id, (list) => ({
        ...list,
        works: [
          ...(list.works ?? []).filter((work) => !out.has(work.workKey)),
          ...add,
        ],
      }));
    },
    onSettled: (lists) => {
      if (client.isMutating({ mutationKey }) > 1) return;
      if (lists) client.setQueryData<Lists>(listKeys.all, lists);
      else void client.invalidateQueries({ queryKey: listKeys.all });
    },
  });
}

// A change after which the lists are as the server has them then (a book
// typed in by hand, put in a list or changed, say), and anything else to
// do once they are (`then`)
function useListsAfter<V, R extends Lists>(
  mutationFn: (v: V) => Promise<R>,
  then?: () => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (lists) => {
      client.setQueryData<Lists>(listKeys.all, lists);
      then?.();
    },
  });
}

export const usePutTyped = () => useListsAfter(putTyped);
export const useChangeTyped = () => useListsAfter(changeTyped);
