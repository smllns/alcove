import { seedOf } from '@/shared/lib/seed';
import { WALL } from './drawingKit';

// What the stats' sections cut through solid (filled by the group they're
// in, var(--poche)): walls, floors and the windows through the walls

// The outer walls either side of a building `wide` across from `x`, cut
// through from its top (`top`) down to the ground
export function OuterWalls({
  x,
  wide,
  top,
  ground,
}: {
  x: number;
  wide: number;
  top: number;
  ground: number;
}) {
  return [x - WALL, x + wide].map((at) => (
    <rect key={at} x={at} y={top} width={WALL} height={ground - top} />
  ));
}

// A floor cut through at `y`, across a building `wide` from `x` and into
// its outer walls
export function FloorSlab({
  x,
  wide,
  y,
}: {
  x: number;
  wide: number;
  y: number;
}) {
  return <rect x={x - WALL} y={y - 3.5} width={wide + 2 * WALL} height='7' />;
}

// A thin wall between two rooms at `x`, `tall` down from `y`; `fill` given
// where the group it's in isn't filled
export function Partition({
  x,
  y,
  tall,
  fill,
}: {
  x: number;
  y: number;
  tall: number;
  fill?: string;
}) {
  return <rect x={x - 1.2} y={y} width='2.4' height={tall} fill={fill} />;
}

// A window cut through an outer wall at `x`: the opening, its sill and
// head, and the glass between
export function WallWindow({
  x,
  y,
  tall,
}: {
  x: number;
  y: number;
  tall: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={WALL} height={tall} fill='var(--bg-mid)' />
      <path
        d={`M${x} ${y}h${WALL}M${x} ${y + tall}h${WALL}M${x + WALL / 2} ${y}v${tall}`}
        stroke='var(--fine)'
        strokeWidth='0.6'
      />
    </g>
  );
}

// A window in the outer walls (at `walls`) of some storeys, each `storey`
// tall from the ground at `ground`, picked by the home (`seed`)
export function WallWindows({
  walls,
  ground,
  storey,
  storeys,
  seed,
}: {
  walls: number[];
  ground: number;
  storey: number;
  storeys: number;
  seed: string;
}) {
  return Array.from({ length: storeys }, (_, f) =>
    walls.map((x, side) => {
      if (seedOf(`${seed}:${f}:${side}`) > 0.7) return null;
      const y = ground - (f + 1) * storey + storey * 0.3;
      return (
        <WallWindow key={`${f}${side}`} x={x} y={y} tall={storey * 0.38} />
      );
    }),
  );
}
