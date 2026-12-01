import type { ReactNode, RefObject } from 'react';
import { HatchPattern } from '@/shared/ui/drawing/HatchPattern';
import { UNDER, type Ids } from './drawingKit';

// The pieces the stats' sections through a building are drawn with, as
// the places draw a home (places.css): what's cut through solid, the
// ground hatched, everything else in a fine line, only the books and the
// light in colour

// The sheet a section's drawn on: `width` across (useDrawingWidth, `svg`
// to measure it by), from `first` at its top down past the ground at
// `ground` to room for the title block, named for those who can't see it
// (`label`)
export function SectionSheet({
  svg,
  ids,
  first,
  width,
  ground,
  label,
  children,
}: {
  svg: RefObject<SVGSVGElement | null>;
  ids: Ids;
  first: number;
  width: number;
  ground: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      ref={svg}
      viewBox={`0 ${first} ${width} ${ground + UNDER - first}`}
      role='img'
      aria-label={label}
      className='block w-full overflow-visible'
    >
      <defs>
        <HatchPattern id={ids.hatch} />
      </defs>
      {children}
    </svg>
  );
}

// The ground, hatched under a solid line
export function Ground({
  ids,
  from,
  to,
  y,
}: {
  ids: Ids;
  from: number;
  to: number;
  y: number;
}) {
  return (
    <>
      <rect
        x={from}
        y={y}
        width={to - from}
        height='18'
        fill={`url(#${ids.hatch})`}
      />
      <line x1={from} x2={to} y1={y} y2={y} stroke='var(--poche)' />
    </>
  );
}

// A level marked as on an architect's section: a small triangle on the
// line, the height by it and what's there under that; gold, the stack's
export function LevelMark({
  x,
  y,
  value,
  name,
  gold,
}: {
  x: number;
  y: number;
  value: string;
  name?: string;
  gold?: boolean;
}) {
  const colour = gold ? 'var(--gold)' : 'var(--fine)';
  return (
    <g>
      <path
        d={`M${x - 6} ${y - 8}H${x + 6}L${x} ${y}Z`}
        fill={gold ? colour : 'none'}
        stroke={colour}
        strokeWidth='0.9'
      />
      <text x={x + 11} y={y - 1} className='fill-ink font-serif text-[11px]'>
        {value}
      </text>
      {name && (
        <text
          x={x + 11}
          y={y + 11}
          className='fill-muted text-[9px] tracking-[0.03em]'
        >
          {name}
        </text>
      )}
    </g>
  );
}
