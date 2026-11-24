import { useState } from 'react';
import { readOwn, storeOwn } from '@/shared/lib/storage';

// How the reader tells how far they've got: by the page they're on, or by
// how much of the book that is. Kept on the device, for every book alike.
export type ProgressUnit = 'page' | 'percent';

const KEY = 'alcove.progress-unit';

export function useProgressUnit() {
  const [unit, setUnit] = useState<ProgressUnit>(() =>
    readOwn(KEY) === 'percent' ? 'percent' : 'page',
  );
  const choose = (next: ProgressUnit) => {
    setUnit(next);
    storeOwn(KEY, next);
  };
  return [unit, choose] as const;
}

// A page as a share of the pages, in whole percent, and back
export const percentOf = (page: number, pages: number) =>
  Math.round((Math.min(page, pages) / pages) * 100);
export const pageAt = (percent: number, pages: number) =>
  Math.round((Math.min(percent, 100) / 100) * pages);
