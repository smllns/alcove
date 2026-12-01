import { useRef, useState } from 'react';
import { useTypedQuery } from '@/shared/lib/useDebouncedValue';

// What a finder's field holds (FinderField): what's typed, the query it
// makes once typing pauses (useTypedQuery), whether what it found is open,
// and `done`, closing it and emptying the field once something's picked
export function useFinder() {
  const field = useRef<HTMLLabelElement>(null);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const { query, pending } = useTypedQuery(text);
  const done = () => {
    setOpen(false);
    setText('');
  };
  return { field, text, setText, open, setOpen, query, pending, done };
}

export type Finder = ReturnType<typeof useFinder>;
