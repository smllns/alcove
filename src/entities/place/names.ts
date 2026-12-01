import type { Home, PlaceRef } from './types';

// The levels of a place, from the top down
export const placeLevels = ['home', 'room', 'unit', 'shelf'] as const;
export type PlaceLevel = (typeof placeLevels)[number];

// What each level of a place is, as the reader is told
export const levelNames: Record<PlaceLevel, string> = {
  home: 'Home',
  room: 'Room',
  unit: 'Bookcase',
  shelf: 'Shelf',
};

// The places `place` names at each level, each found within the one above
// it; missing from the first the tree no longer has
export function placeNodes(homes: Home[], place: PlaceRef) {
  const home = homes.find((h) => h.id === place.home);
  const room = home?.rooms.find((r) => r.id === place.room);
  const unit = room?.units.find((u) => u.id === place.unit);
  const shelf = unit?.shelves.find((s) => s.id === place.shelf);
  return { home, room, unit, shelf };
}

// The way down to a book's place, home first: home, room, bookcase and
// shelf with their names. As far down as the tree still has them.
export function placePath(homes: Home[], place: PlaceRef) {
  const { home, room, unit, shelf } = placeNodes(homes, place);
  const steps: [PlaceLevel, { name: string } | undefined][] = [
    ['home', home],
    ['room', room],
    ['unit', unit],
    ['shelf', shelf],
  ];
  return steps.flatMap(([level, node]) =>
    node ? [{ level, name: node.name }] : [],
  );
}
