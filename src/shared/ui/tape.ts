// Washi tape, for paper stuck on with it (TapedLabel, a card on the start
// page): see-through, in a colour, with a soft sheen where it catches the
// light
export const tape = (tone: string) =>
  [
    'linear-gradient(to bottom, rgb(255 255 255 / 0.3), transparent 45%, rgb(255 255 255 / 0.12))',
    `color-mix(in oklab, ${tone} 45%, transparent)`,
  ].join(', ');

// Where the tape was torn off the roll: straight along its length, each
// end ripped a little crooked, a different way for each piece
export const torn = [
  'polygon(2% 0, 100% 0, 97% 100%, 0 100%)',
  'polygon(0 0, 97% 0, 100% 100%, 3% 100%)',
  'polygon(0 0, 100% 0, 98% 60%, 100% 100%, 1% 100%, 3% 35%)',
];
