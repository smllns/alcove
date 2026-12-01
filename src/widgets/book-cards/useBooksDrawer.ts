import { useState } from 'react';
import type { Book } from '@/entities/book/types';
import { paths } from '@/shared/config/paths';
import { HOVER, useMediaQuery } from '@/shared/lib/useMediaQuery';

// A page of the group's own, to go on to from its books (an author's)
export type GroupPage = { to: string; label: string };

// An author's own page, from their books
export const authorPage = (name: string): GroupPage => ({
  to: paths.author(name),
  label: 'Author’s page',
});

// Which group's books are open in the drawer (BooksDrawer), if any: the
// one last opened kept as the drawer goes, so it doesn't empty on its way
// down. With it, whether the screen hovers (`hover`), where the books show
// in a card instead and the drawer stays away.
export function useBooksDrawer() {
  const hover = useMediaQuery(HOVER);
  const [opened, setOpened] = useState(false);
  const [shown, setShown] = useState<{
    title: string;
    books: Book[];
    page?: GroupPage;
  }>({
    title: '',
    books: [],
  });
  return {
    hover,
    open: opened,
    ...shown,
    show: (title: string, books: Book[], page?: GroupPage) => {
      setShown({ title, books, page });
      setOpened(true);
    },
    onClose: () => setOpened(false),
  };
}
