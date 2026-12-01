import { useEffect, useState } from 'react';

// `value`, but only once it has stopped changing for `delay` ms
export function useDebouncedValue<T>(value: T, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

// What's typed in a search box, to search by: trimmed, once typing has
// paused (nothing at once when it's emptied), and whether the box holds
// something else still to search for (`pending`)
export function useTypedQuery(text: string) {
  const typed = useDebouncedValue(text.trim(), 300);
  const query = text.trim() ? typed : '';
  return { query, pending: text.trim() !== query };
}
