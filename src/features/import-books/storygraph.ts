import type { ReadingState } from '@/entities/book/types';
import {
  dayOf,
  formatOf,
  isbnOf,
  namesOf,
  plainOf,
  starsOf,
  titleOf,
} from './fields';
import type { Imported } from './imported';

// How far a StoryGraph reader got, as alcove has it: a book paused counted
// as still being read
const states: Record<string, ReadingState> = {
  read: 'read',
  'currently-reading': 'reading',
  'to-read': 'unread',
  'did-not-finish': 'dnf',
  paused: 'reading',
};

// Whether an export is StoryGraph's: by the columns only it has
export const isStoryGraph = (columns: string[]) =>
  columns.includes('Read Status') && columns.includes('ISBN/UID');

// The days of each reading StoryGraph has, the earliest first:
// "2019/01/05-2019/02/10, 2023/01/05-2023/02/10"
function readings(value: string | undefined) {
  return (value ?? '')
    .split(',')
    .map((each) => each.trim())
    .filter(Boolean)
    .map((each) => {
      const [started, finished] = each.split(/\s*-\s*(?=\d{4})/);
      return { started: dayOf(started), finished: dayOf(finished) };
    });
}

// A row of StoryGraph's export (Manage Account, Export StoryGraph Library)
// as a book to bring over: the title, its writers, its ISBN (StoryGraph's
// own ids left out), the format, and the reader's own part (how far they
// got, the days of their last reading and the readings before, stars and
// review)
export function fromStoryGraph(row: Record<string, string>): Imported {
  const status = row['Read Status']?.trim() ?? '';
  const reading = states[status] ?? 'unread';
  const { format, nonPhysical } = formatOf(row['Format']);
  const all = readings(row['Dates Read']);
  const days = all.at(-1) ?? { started: undefined, finished: undefined };
  return {
    wanted: status === 'to-read',
    added: dayOf(row['Date Added']),
    book: {
      ...titleOf(row['Title'] ?? ''),
      authors: namesOf(row['Authors']),
      isbn: isbnOf(row['ISBN/UID']),
      format,
      copy: {
        status: 'shelf',
        nonPhysical,
        reading,
        started: reading === 'unread' ? undefined : days.started,
        finished:
          reading === 'read' || reading === 'dnf'
            ? (days.finished ?? dayOf(row['Last Date Read']))
            : undefined,
        // The readings before the last, each read through
        reads: all.length > 1 ? all.slice(0, -1) : undefined,
        rating: starsOf(row['Star Rating']),
        review: plainOf(row['Review']),
      },
    },
  };
}
