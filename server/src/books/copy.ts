import { z } from 'zod';
import {
  copyConditions,
  copyStatuses,
  nonPhysicalWays,
  readingStates,
  type CopyDetails,
  type ReadingState,
} from '../db.js';
import { day, list, maybe, optionalText, pastDay } from '../lib/validation.js';
import { placeRefSchema } from '../places/schemas.js';
import { webLink } from './links.js';

// Stars out of five, in halves, as on Letterboxd
const rating = maybe(
  z
    .number({ error: 'Rate it from half a star to five.' })
    .min(0.5, 'Rate it from half a star to five.')
    .max(5, 'Rate it from half a star to five.')
    .multipleOf(0.5, 'Rate it in half stars.'),
);

// How the book came to the reader: bought, a gift, … or in their own words.
// Dropped altogether when nothing in it is filled in.
const acquired = maybe(
  z.object({
    how: optionalText(60),
    from: optionalText(120),
    date: pastDay,
  }),
).transform((value) =>
  value && (value.how || value.from || value.date) ? value : undefined,
);

// When the reader read it, and for one still being read (or put down), the
// page they're on. A book with a start but no finish is still being read,
// whatever it was marked as; one not read has no dates at all.
const readingDates = (
  reading: ReadingState | undefined,
  started: string | undefined,
  finished: string | undefined,
  progress: number | undefined,
) => {
  if (reading === 'read' && started && !finished)
    return { reading: 'reading' as const, started, progress };
  if (reading === 'read') return { reading, started, finished };
  if (reading === 'reading') return { reading, started, progress };
  if (reading === 'dnf') return { reading, started, finished, progress };
  return { reading };
};

// A time the book was read before, the finish (or the day it was put
// down) never before the start
const pastRead = z
  .object({ started: pastDay, finished: pastDay, dnf: maybe(z.boolean()) })
  .refine(
    ({ started, finished }) => !started || !finished || finished >= started,
    { path: ['finished'], message: 'It can’t end before it started.' },
  )
  .transform(({ dnf, ...days }) => ({ ...days, ...(dnf && { dnf }) }));

// The reader's own copy
export const copySchema = z
  .object({
    nonPhysical: maybe(z.enum(nonPhysicalWays)),
    place: maybe(placeRefSchema),
    // When the reader put it there, as their own screen has it (books put
    // somewhere together, one a moment after the other, to keep their
    // order); taken only when it's fresh, the server's own time otherwise
    placedAt: maybe(z.iso.datetime()),
    location: optionalText(120),
    status: maybe(z.enum(copyStatuses)).transform(
      (status) => status ?? 'shelf',
    ),
    reading: maybe(z.enum(readingStates)),
    started: pastDay,
    finished: pastDay,
    // The page they've got to, in a book they're reading
    progress: maybe(z.number().int().min(0).max(100_000)),
    reads: maybe(
      z.array(pastRead).max(50, 'That’s a lot of reads. Keep it to 50.'),
    ).transform((reads) => (reads?.length ? reads : undefined)),
    rating,
    acquired,
    person: optionalText(120),
    since: pastDay,
    due: day,
    condition: maybe(z.enum(copyConditions)),
    review: optionalText(20000),
    // A single note, as they once were, becomes the first of a list
    notes: z.preprocess(
      (value) => (typeof value === 'string' ? [value] : value),
      list(
        z.string().trim().max(5000, 'Keep a note under 5000 characters.'),
        100,
        'That’s a lot of notes. Keep it to 100.',
      ),
    ),
    quotes: list(
      z.string().trim().max(3000, 'Keep a quote under 3000 characters.'),
      100,
      'That’s a lot of quotes. Keep it to 100.',
    ),
    links: list(webLink, 20, 'Keep it to 20 links.'),
  })
  .refine(
    ({ reading, started, finished }) =>
      (reading !== 'read' && reading !== 'dnf') ||
      !started ||
      !finished ||
      finished >= started,
    { path: ['finished'], message: 'It can’t end before it started.' },
  )
  .refine(
    ({ status, since, due }) =>
      status === 'shelf' || !since || !due || due >= since,
    { path: ['due'], message: 'Due back can’t come before the loan began.' },
  )
  // Loan details mean nothing for a book that's at home, and a place,
  // a loan or a condition nothing for one that isn't on the shelves
  .transform(
    ({ person, since, due, reading, started, finished, progress, ...copy }) => {
      const dates = readingDates(reading, started, finished, progress);
      if (copy.nonPhysical)
        return {
          ...copy,
          status: 'shelf' as const,
          place: undefined,
          placedAt: undefined,
          location: undefined,
          condition: undefined,
          ...dates,
        };
      return {
        ...copy,
        ...(copy.status !== 'shelf' && { person, since, due }),
        ...dates,
      };
    },
  );

// Whether the reader has begun a book: being read, or read (one put down
// may well be wanted again)
export const begun = (reading: ReadingState | undefined) =>
  reading === 'read' || reading === 'reading';

// Every day the reader finished the book on, this time and the times
// before (not those they put it down on), the earliest first
export const finishedDays = (copy?: CopyDetails) =>
  [
    ...(copy?.reads ?? []).flatMap((read) =>
      !read.dnf && read.finished ? [read.finished] : [],
    ),
    ...(copy?.reading === 'read' && copy.finished ? [copy.finished] : []),
  ].sort();
