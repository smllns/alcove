// Piles of lists side by side, the floor's width shared evenly among as
// many as fit (four, at the widest), each on its own stretch of floor,
// carrying over onto the next floor down as there are more. Each takes
// three rows of the floor it's on (stackClass): its pile, its name, its
// count, so every pile on a floor stands on the same line, however many
// lines their names take.
export const floorClass =
  'grid grid-cols-2 gap-x-8 pt-4 sm:grid-cols-3 lg:grid-cols-4';
export const stacksClass = `${floorClass} gap-y-14`;
export const stackClass = 'row-span-3 grid grid-rows-subgrid gap-y-0';
// A list's name under its floor, as a room's is written on the drawing of
// a home: in spaced capitals
export const stackNameClass =
  'mt-3 w-full text-balance break-words text-center text-xs uppercase leading-relaxed tracking-[0.2em]';
