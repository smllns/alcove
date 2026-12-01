import { everRead, finishedDays } from '@/entities/book/reads';
import { isPhysical } from '@/entities/book/nonPhysical';
import type { Book } from '@/entities/book/types';

// How the grid and the list are ordered (either way round), and which
// books fade back, so the rest stand out without anything being hidden
export type ShelfOrder =
  'added' | 'title' | 'author' | 'rating' | 'average' | 'read' | 'published';
export type ShelfFade = 'none' | 'read' | 'unread';
// Which books are shown: the physical ones, or those and the ones read
// without having them
export type ShelfShow = 'physical' | 'all';
// How the shelf is arranged: an order, which way round, what fades and
// which books are there at all
export type Arrangement = {
  order: ShelfOrder;
  reversed: boolean;
  fade: ShelfFade;
  show: ShelfShow;
};

// Newest first, nothing faded, every book: how the shelves start
export const usual: Arrangement = {
  order: 'added',
  reversed: false,
  fade: 'none',
  show: 'all',
};

// Whether putting the books in order (or leaving some out) takes all of
// them, not just the pages loaded so far
export const needsEveryBook = ({ order, reversed, show }: Arrangement) =>
  order !== 'added' || reversed || show !== 'all';

// One way of ordering, with its two ways round, the usual one first
export type OrderOption = {
  value: ShelfOrder;
  label: string;
  ways: [string, string];
};

// Every way: the reader's books on the shelves, and in a list of theirs
export const orders: OrderOption[] = [
  { value: 'added', label: 'Recently added', ways: ['Newest', 'Oldest'] },
  { value: 'title', label: 'Title', ways: ['A–Z', 'Z–A'] },
  { value: 'author', label: 'Author', ways: ['A–Z', 'Z–A'] },
  { value: 'rating', label: 'Your rating', ways: ['Highest', 'Lowest'] },
  { value: 'average', label: 'Average rating', ways: ['Highest', 'Lowest'] },
  { value: 'read', label: 'Recently read', ways: ['Latest', 'Earliest'] },
  { value: 'published', label: 'First published', ways: ['Newest', 'Oldest'] },
];

// On the shelves, all but how readers at large rate a book, which only a
// book brought over from another site knows
export const shelfOrders = orders.filter((o) => o.value !== 'average');

// A list someone else made: in the order they put it, or the other way
// round, rather than by when it was put in
export const madeListOrders: OrderOption[] = orders.map((o) =>
  o.value === 'added'
    ? { ...o, label: 'List order', ways: ['As made', 'Reversed'] }
    : o,
);

export const fades: { value: ShelfFade; label: string }[] = [
  { value: 'none', label: 'Nothing' },
  { value: 'read', label: 'Books I’ve read' },
  { value: 'unread', label: 'Books I haven’t read' },
];

export const shows: { value: ShelfShow; label: string }[] = [
  { value: 'all', label: 'All books' },
  { value: 'physical', label: 'Physical' },
];

// What `show` keeps of the books, if it leaves any out
export const keptBy = (show: ShelfShow) =>
  show === 'physical' ? isPhysical : undefined;

const collator = new Intl.Collator('en', {
  sensitivity: 'base',
  numeric: true,
});

// A title as it's filed: "The Secret History" under S
const filedTitle = (book: Book) => book.title.replace(/^(the|a|an)\s+/i, '');
// An author as they're filed: by surname, the last word of the name
const surname = (book: Book) => book.authors[0]?.trim().split(/\s+/).at(-1);
// When it first came out; for a book added before that was asked, the
// year it was given
export const publishedIn = (book: Book) =>
  book.firstPublishedYear ?? book.publishedYear;
// When it was last read: finished, or else started
const readOn = (book: Book) =>
  finishedDays(book.copy).at(-1) ?? book.copy?.started;

const byTitle = (a: Book, b: Book) =>
  collator.compare(filedTitle(a), filedTitle(b));

type Compare = (a: Book, b: Book) => number;

// Compares by `key`, the usual way round (highest first, if `high`) or
// `reversed`. Books without one go last either way; ties go by title.
const by =
  <T extends string | number>(
    key: (book: Book) => T | undefined,
    high: boolean,
  ) =>
  (reversed: boolean): Compare =>
  (a, b) => {
    const x = key(a);
    const y = key(b);
    if (x === undefined || y === undefined)
      return x === y ? byTitle(a, b) : x === undefined ? 1 : -1;
    const order =
      typeof x === 'number'
        ? x - (y as number)
        : collator.compare(x, y as string);
    return (high !== reversed ? -order : order) || byTitle(a, b);
  };

// What each order goes by, for those that go by something a book may not
// say: an order none of the books say anything for is no order at all
const goesBy = {
  rating: (book: Book) => book.copy?.rating,
  average: (book: Book) => book.averageRating,
  read: readOn,
  published: publishedIn,
};
// The same, looked up by any order (those going by nothing missing)
const keyOf: Partial<Record<ShelfOrder, (book: Book) => unknown>> = goesBy;

// Those of `options` that order `books` by anything
export const ordersFor = (options: OrderOption[], books: Book[]) =>
  options.filter(({ value }) => {
    const key = keyOf[value];
    return !key || books.some((book) => key(book) !== undefined);
  });

const compare: Record<
  Exclude<ShelfOrder, 'added'>,
  (reversed: boolean) => Compare
> = {
  title: (reversed) => (a, b) => (reversed ? byTitle(b, a) : byTitle(a, b)),
  author: by(surname, false),
  rating: by(goesBy.rating, true),
  average: by(goesBy.average, true),
  read: by(goesBy.read, true),
  published: by(goesBy.published, true),
};

// The books in `order`, maybe `reversed`; newest added first is how they
// come
export const ordered = (books: Book[], order: ShelfOrder, reversed: boolean) =>
  order === 'added'
    ? reversed
      ? books.toReversed()
      : books
    : books.toSorted(compare[order](reversed));

// Whether a book fades back. One still being read for the first time
// hasn't been read yet, so it fades with the unread.
export const fadesBack = (book: Book, fade: ShelfFade) => {
  if (fade === 'none') return false;
  const read = everRead(book.copy);
  return fade === 'read' ? read : !read;
};
