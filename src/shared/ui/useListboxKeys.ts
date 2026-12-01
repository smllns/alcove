import {
  useEffect,
  type Dispatch,
  type KeyboardEvent,
  type RefObject,
  type SetStateAction,
} from 'react';
import { jumpTo, type SelectOption } from './selectOptions';

type ListboxKeys<T extends string> = {
  open: boolean;
  setOpen: (open: boolean) => void;
  list: RefObject<HTMLUListElement | null>;
  search: RefObject<HTMLInputElement | null>;
  // The options on show, and which of them is active
  shown: SelectOption<T>[];
  active: number;
  setActive: Dispatch<SetStateAction<number>>;
  searchable: boolean;
  pick: (option: SelectOption<T> | undefined) => void;
};

// A Select's open menu from the keyboard: focus into it as it opens, the
// active option kept in view, and the keys that move, pick and close
// (typing a letter jumps to it when there's no search box)
export function useListboxKeys<T extends string>({
  open,
  setOpen,
  list,
  search,
  shown,
  active,
  setActive,
  searchable,
  pick,
}: ListboxKeys<T>) {
  // Into the menu as it opens; the active option kept in view
  useEffect(() => {
    if (open) (search.current ?? list.current)?.focus();
  }, [open, search, list]);
  useEffect(() => {
    if (!open) return;
    list.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, active, list]);

  return (e: KeyboardEvent) => {
    const last = shown.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((i) => Math.min(i + 1, last)),
      ArrowUp: () => setActive((i) => Math.max(i - 1, 0)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => pick(shown[active]),
      Tab: () => setOpen(false),
    };
    if (moves[e.key]) {
      if (e.key !== 'Tab') e.preventDefault();
      moves[e.key]();
      return;
    }
    if (!searchable) {
      const next = jumpTo(shown, e.key, active);
      if (next !== null) setActive(next);
    }
  };
}
