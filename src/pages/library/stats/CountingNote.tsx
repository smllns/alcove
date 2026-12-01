import type { ReactNode } from 'react';

// How many of the books a chapter counts (`dated`, `of` how many), those
// with the day it goes by (`those`), as said under its drawing
export function CountingNote({
  dated,
  of,
  those,
}: {
  dated: number;
  of: ReactNode;
  those: string;
}) {
  return (
    <>
      Counting {dated.toLocaleString('en')} of {of}, those with {those}.
    </>
  );
}
