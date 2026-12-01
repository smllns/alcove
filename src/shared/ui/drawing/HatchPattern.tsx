// The diagonal hatching a section drawing fills the ground with, for an
// svg's defs, used by its `id`
export function HatchPattern({
  id,
  strokeWidth,
}: {
  id: string;
  strokeWidth?: string;
}) {
  return (
    <pattern
      id={id}
      width='7'
      height='7'
      patternUnits='userSpaceOnUse'
      patternTransform='rotate(45)'
    >
      <line y2='7' stroke='var(--hatch)' strokeWidth={strokeWidth} />
    </pattern>
  );
}
