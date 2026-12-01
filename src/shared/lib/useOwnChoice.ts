import { useState } from 'react';
import { readOwn, storeOwn } from './storage';

// One of `values` the reader chose, kept for them under `key` (`fallback`
// till they choose), and the way to choose another
export function useOwnChoice<T extends string>(
  key: string,
  values: readonly T[],
  fallback: T,
) {
  const [value, setValue] = useState<T>(() => {
    const kept = readOwn(key);
    return values.find((each) => each === kept) ?? fallback;
  });
  const choose = (next: T) => {
    setValue(next);
    storeOwn(key, next);
  };
  return [value, choose] as const;
}
