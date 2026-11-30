import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  addBook,
  deleteBook,
  fetchBook,
  fetchBooks,
  fetchOwnedWork,
  fetchReadingNow,
  fetchUploadsEnabled,
  type BooksPage,
  updateBook,
} from './api';
import { useSignedIn } from '@/shared/lib/session';
import type { Book, BookInput, CopyDetails } from './types';

export const bookKeys = {
  all: ['books'] as const,
  shelf: ['books', 'shelf'] as const,
  reading: ['books', 'reading'] as const,
  book: (id: string) => ['books', 'one', id] as const,
  byWork: (workKey: string) => ['books', 'by-work', workKey] as const,
};

// The reader's own copy of a work from the catalogue: its id, or null
export const useOwnedWork = (workKey: string, enabled = true) =>
  useQuery({
    queryKey: bookKeys.byWork(workKey),
    queryFn: () => fetchOwnedWork(workKey),
    enabled: useSignedIn() && enabled,
  });

// Changes the books already loaded onto the shelf, before the refetch
// comes back with the same
export const onShelf = (
  client: QueryClient,
  change: (page: BooksPage) => BooksPage,
) =>
  client.setQueryData<InfiniteData<BooksPage>>(
    bookKeys.shelf,
    (data) => data && { ...data, pages: data.pages.map(change) },
  );

// The reader's books, newest first, a page at a time. Not `enabled`, it
// asks for nothing itself, but still gives what's been loaded already.
export const useBooks = (enabled = true) =>
  useInfiniteQuery({
    queryKey: bookKeys.shelf,
    enabled: useSignedIn() && enabled,
    queryFn: ({ pageParam }) => fetchBooks(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });

// The books the reader is reading now, all at once however far the shelf
// has loaded, for the shelves to show first
export const useReadingNow = (enabled = true) =>
  useQuery({
    queryKey: bookKeys.reading,
    queryFn: fetchReadingNow,
    enabled: useSignedIn() && enabled,
  });

// One book. Opened from the shelf, it's there at once, as the shelf had it.
export function useBook(id: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: bookKeys.book(id),
    queryFn: () => fetchBook(id),
    initialData: () =>
      client
        .getQueryData<InfiniteData<BooksPage>>(bookKeys.shelf)
        ?.pages.flatMap((page) => page.books)
        .find((book) => book.id === id),
    initialDataUpdatedAt: () =>
      client.getQueryState(bookKeys.shelf)?.dataUpdatedAt,
  });
}

// A book added, changed or taken off: how many books each place and list
// holds may have changed with it
export const recount = (client: QueryClient) => {
  void client.invalidateQueries({ queryKey: ['places'] });
  void client.invalidateQueries({ queryKey: ['lists'] });
};

// Added, it's on the shelf and the reader's copy of its work at once (so
// a page of the book come back to knows it's theirs from the first look),
// before the refetch says the same
export function useAddBook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: addBook,
    onSuccess: (book) => {
      const work = book.openLibrary?.work;
      if (work) client.setQueryData(bookKeys.byWork(work), book.id);
      client.setQueryData<InfiniteData<BooksPage>>(
        bookKeys.shelf,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page, i) =>
              i ? page : { ...page, books: [book, ...page.books] },
            ),
          },
      );
      recount(client);
      return client.invalidateQueries({ queryKey: bookKeys.all });
    },
  });
}

export function useUpdateBook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BookInput }) =>
      updateBook(id, input),
    onSuccess: (book: Book) => {
      client.setQueryData(bookKeys.book(book.id), book);
      onShelf(client, (page) => ({
        ...page,
        books: page.books.map((b) => (b.id === book.id ? book : b)),
      }));
      void client.invalidateQueries({ queryKey: bookKeys.all });
      recount(client);
    },
  });
}

export function useDeleteBook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteBook,
    onSuccess: (_, id) => {
      // Off the shelf straight away, before the refetch comes back
      onShelf(client, (page) => ({
        ...page,
        books: page.books.filter((book) => book.id !== id),
        total: Math.max(page.total - 1, 0),
      }));
      void client.invalidateQueries({ queryKey: bookKeys.all });
      recount(client);
    },
  });
}

// Something about the book changed right on its page (what it's about),
// nothing else
export function useEditBook(book: Book) {
  const update = useUpdateBook();
  return {
    // The book as it is, with the change; the server takes only what's
    // part of a book, not its id or dates
    save: (change: Partial<BookInput>) =>
      update.mutate({ id: book.id, input: { ...book, ...change } }),
    // The book as it's being changed to, until it's saved
    pending: update.isPending ? update.variables.input : undefined,
    error: update.error?.message,
  };
}

// The same for the reader's copy (the rating, the notes, the quotes)
export function useEditCopy(book: Book) {
  const edit = useEditBook(book);
  return {
    save: (change: Partial<CopyDetails>) =>
      edit.save({ copy: { status: 'shelf', ...book.copy, ...change } }),
    pending: edit.pending?.copy,
    error: edit.error,
  };
}

export const useUploadsEnabled = () =>
  useQuery({
    queryKey: ['uploads', 'enabled'],
    queryFn: fetchUploadsEnabled,
    enabled: useSignedIn(),
    staleTime: Infinity,
  }).data ?? false;
