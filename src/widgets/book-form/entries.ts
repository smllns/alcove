import { afterCollapse } from '@/shared/lib/collapseTiming';
import type { DraftForm } from './draft';

// Lists the reader can add to, kept beside the text fields. Each entry has
// an id, so it keeps its place (and its animation) as others come and go;
// a removed one is `leaving` while it folds away.
export type TextEntry = { id: number; text: string; leaving?: boolean };
export type LinkEntry = {
  id: number;
  label: string;
  url: string;
  leaving?: boolean;
};
// A time the book was read before: its days as typed, and whether it was
// put down unfinished
export type ReadEntry = {
  id: number;
  started: string;
  finished: string;
  dnf: boolean;
  leaving?: boolean;
};
export type DraftLists = {
  quotes: TextEntry[];
  notes: TextEntry[];
  links: LinkEntry[];
  reads: ReadEntry[];
};

let lastEntryId = 0;
export const entryId = () => ++lastEntryId;

export const emptyLists: DraftLists = {
  quotes: [],
  notes: [],
  links: [],
  reads: [],
};

// Each entry with its place among those staying, which is how errors from
// the server count them; -1 for one on its way out
const numbered = <T extends { leaving?: boolean }>(entries: T[]) => {
  let place = 0;
  return entries.map((entry) => ({
    entry,
    place: entry.leaving ? -1 : place++,
  }));
};

// Removing an entry folds it away first, then drops it
function foldAwayEntry<T extends { id: number; leaving?: boolean }>(
  update: (change: (entries: T[]) => T[]) => void,
  id: number,
) {
  update((entries) =>
    entries.map((e) => (e.id === id ? { ...e, leaving: true } : e)),
  );
  afterCollapse(() => update((entries) => entries.filter((e) => e.id !== id)));
}

// One list as the form shows it: its rows numbered, whether any are left,
// and taking away, changing and adding entries. Taking one away clears
// the list's errors, which count places that have just moved.
export function entryList<T extends { id: number; leaving?: boolean }>(
  form: DraftForm,
  name: keyof DraftLists,
  entries: T[],
  onChange: (update: (entries: T[]) => T[]) => void,
) {
  const rows = numbered(entries);
  return {
    rows,
    live: rows.some((row) => row.place >= 0),
    remove: (id: number) => {
      foldAwayEntry(onChange, id);
      form.clearErrorsUnder(`copy.${name}.`);
    },
    edit: (id: number, change: Partial<T>) =>
      onChange((list) =>
        list.map((x) => (x.id === id ? { ...x, ...change } : x)),
      ),
    add: (blank: Omit<T, 'id'>) =>
      onChange((list) => [...list, { id: entryId(), ...blank } as T]),
  };
}

// The lists as they'll be saved: no blank entries, none on their way out.
// The form tidies its own lists this way before saving, so an error about
// the second link points at the second one it shows.
const tidyText = (entries: TextEntry[]) =>
  entries.filter((entry) => !entry.leaving && entry.text.trim());

export const tidyLists = ({
  quotes,
  notes,
  links,
  reads,
}: DraftLists): DraftLists => ({
  quotes: tidyText(quotes),
  notes: tidyText(notes),
  // A name with no address to go with it has nothing to link to
  links: links.filter((link) => !link.leaving && link.url.trim()),
  reads: reads.filter((read) => !read.leaving),
});
