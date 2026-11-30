import { useEffect } from 'react';

const NAME = 'alcove';

// What the browser's tab (and its history, and a bookmark) calls the page:
// what's on it, then alcove ("The Secret History · alcove"); alcove alone
// while that's not known yet, or for a page that's alcove itself
export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${NAME}` : NAME;
  }, [title]);
}
