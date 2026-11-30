import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSignedIn } from '@/shared/lib/session';
import {
  fetchSaved,
  fetchSharedList,
  saveList,
  searchSharedLists,
  unsaveList,
} from './api';
import { isSaved } from './opening';
import { listKeys } from './queries';
import type { SavedList } from './types';

// Other readers' lists: found, opened, and kept by the reader to come
// back to (their own lists are in queries)

// Other readers' public lists by name, once two letters are typed
export const useSharedLists = (query: string) =>
  useQuery({
    queryKey: [...listKeys.all, 'shared', 'search', query.toLowerCase()],
    queryFn: () => searchSharedLists(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000,
  });

// Another reader's public list, opened
export const useSharedList = (id: string) =>
  useQuery({
    queryKey: [...listKeys.all, 'shared', id],
    queryFn: () => fetchSharedList(id),
    staleTime: 5 * 60 * 1000,
  });

const savedKey = [...listKeys.all, 'saved'];

// Other readers' lists the reader's kept
export const useSavedLists = () =>
  useQuery({
    queryKey: savedKey,
    queryFn: fetchSaved,
    staleTime: Infinity,
    enabled: useSignedIn(),
  });

// One kept, or let go (`keep`): so at once, as it was again if the server
// won't have it
export function useKeepList() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ list, keep }: { list: SavedList; keep: boolean }) =>
      keep ? saveList(list) : unsaveList(list),
    onMutate: ({ list, keep }) => {
      void client.cancelQueries({ queryKey: savedKey });
      const was = client.getQueryData<SavedList[]>(savedKey);
      const others = (was ?? []).filter(
        (each) => !isSaved(each, list.kind, list.ref),
      );
      client.setQueryData(savedKey, keep ? [list, ...others] : others);
      return { was };
    },
    onError: (_, __, context) =>
      context?.was && client.setQueryData(savedKey, context.was),
    onSuccess: (saved) => client.setQueryData(savedKey, saved),
  });
}
