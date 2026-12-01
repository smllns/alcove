import type { Book } from '@/entities/book/types';
import type { Home, Room, Shelf, Unit } from './types';

// The reader's books put where they're kept, place by place. A book kept
// only as far as a bookcase (not a shelf of it), a room or a home is
// `loose` there, lying in a pile rather than standing on a shelf.

type ShelfBooks = { shelf: Shelf; books: Book[] };
// Kept in a home but in no room: in its attic, opened like a room
export const LOOSE = 'loose';

export type UnitBooks = {
  unit: Unit;
  shelves: ShelfBooks[];
  loose: Book[];
  count: number;
};
export type RoomBooks = {
  room: Room;
  units: UnitBooks[];
  loose: Book[];
  count: number;
};
export type HomeBooks = {
  home: Home;
  rooms: RoomBooks[];
  loose: Book[];
  count: number;
};

const sum = (each: { count: number }[]) =>
  each.reduce((total, one) => total + one.count, 0);

// The books of a bookcase: those lying on it, then those on its shelves,
// or (`shelvesFirst`) the other way round
const booksOfUnit = ({ loose, shelves }: UnitBooks, shelvesFirst: boolean) => {
  const shelved = shelves.flatMap((shelf) => shelf.books);
  return shelvesFirst ? [...shelved, ...loose] : [...loose, ...shelved];
};

// Every book in a room: bookcase by bookcase, then those lying in it
export const booksOfRoom = (
  { units, loose }: Pick<RoomBooks, 'units' | 'loose'>,
  shelvesFirst = false,
) => [...units.flatMap((unit) => booksOfUnit(unit, shelvesFirst)), ...loose];

// Every book kept in a home, wherever in it: those in no room, then room
// by room, those lying in it before its bookcases'
export const booksOfHome = (home: HomeBooks) => [
  ...home.loose,
  ...home.rooms.flatMap(({ units, loose }) => [
    ...loose,
    ...units.flatMap((unit) => booksOfUnit(unit, false)),
  ]),
];

// A home's books in no room, opened as a room of their own (LOOSE): the
// attic, in the drawing
export const atticRoom = ({ loose }: Pick<HomeBooks, 'loose'>) => ({
  name: 'Not sorted',
  units: [] as UnitBooks[],
  loose,
  count: loose.length,
});

export function arrange(homes: Home[], books: Book[]) {
  // Books by the deepest place they're in; a place since removed is left
  // for the one above it
  const at = new Map<string, Book[]>();
  const known = new Set(
    homes.flatMap((home) => [
      home.id,
      ...home.rooms.flatMap((room) => [
        room.id,
        ...room.units.flatMap((unit) => [
          unit.id,
          ...unit.shelves.map((shelf) => shelf.id),
        ]),
      ]),
    ]),
  );
  const unplaced: Book[] = [];
  for (const book of books) {
    const place = book.copy?.place;
    const deepest = [place?.shelf, place?.unit, place?.room, place?.home].find(
      (id) => id && known.has(id),
    );
    if (deepest) at.set(deepest, [...(at.get(deepest) ?? []), book]);
    else unplaced.push(book);
  }
  // In the order they were put there, the last put there last
  const since = (book: Book) => book.copy?.placedAt ?? book.createdAt;
  const booksAt = (id: string) =>
    (at.get(id) ?? []).toSorted((a, b) => since(a).localeCompare(since(b)));

  const arranged: HomeBooks[] = homes.map((home) => {
    const rooms = home.rooms.map((room) => {
      const units = room.units.map((unit) => {
        const shelves = unit.shelves.map((shelf) => ({
          shelf,
          books: booksAt(shelf.id),
        }));
        const loose = booksAt(unit.id);
        const count =
          loose.length + shelves.reduce((n, s) => n + s.books.length, 0);
        return { unit, shelves, loose, count };
      });
      const loose = booksAt(room.id);
      return { room, units, loose, count: loose.length + sum(units) };
    });
    const loose = booksAt(home.id);
    return { home, rooms, loose, count: loose.length + sum(rooms) };
  });
  return { homes: arranged, unplaced };
}
