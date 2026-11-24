import { Router } from 'express';
import type { ObjectId } from 'mongodb';
import { currentUser } from '../auth/middleware.js';
import { books, type BookDoc, type HomeNode, type PlaceRef } from '../db.js';
import { toCsv } from '../lib/csv.js';
import { finishedDays } from './copy.js';
import { getLists } from '../lists/repository.js';
import { getPlaces } from '../places/repository.js';

// Every book of the reader's as a file to keep or take elsewhere: laid out
// as Goodreads lays out its own export (which Goodreads, StoryGraph and
// alcove itself all read back), with what only alcove knows (where each
// book lives, who has it, notes and quotes) in columns after those
export const exportRouter = Router();

// A day as Goodreads writes one: 2026/11/16
const day = (date?: string | Date) =>
  date &&
  (date instanceof Date ? date.toISOString() : date)
    .slice(0, 10)
    .replace(/-/g, '/');

const shelves = {
  read: 'read',
  reading: 'currently-reading',
  dnf: 'did-not-finish',
  unread: 'to-read',
} as const;
const bindings = {
  hardcover: 'Hardcover',
  paperback: 'Paperback',
  pocket: 'Mass Market Paperback',
} as const;
const readAs = {
  ebook: 'Kindle Edition',
  audiobook: 'Audiobook',
} as const;

// Where a book lives, home down to shelf: "Flat › Living room › Tall case"
function placeName(homes: HomeNode[], at?: PlaceRef) {
  const home = homes.find((each) => each.id === at?.home);
  const room = home?.rooms.find((each) => each.id === at?.room);
  const unit = room?.units.find((each) => each.id === at?.unit);
  const shelf = unit?.shelves.find((each) => each.id === at?.shelf);
  return [home, room, unit, shelf]
    .flatMap((each) => each?.name ?? [])
    .join(' › ');
}

const columns = [
  'Title',
  'Author',
  'Additional Authors',
  'ISBN13',
  'My Rating',
  'Publisher',
  'Binding',
  'Number of Pages',
  'Year Published',
  'Original Publication Year',
  'Date Read',
  'Date Added',
  'Bookshelves',
  'Exclusive Shelf',
  'My Review',
  'Private Notes',
  'Owned Copies',
  'Date Started',
  'Read Count',
  'Rating in Halves',
  'Place',
  'Who Has It',
  'Lent To or Borrowed From',
  'Language',
  'Original Title',
  'Translators',
  'Series',
  'Quotes',
];

async function rowsOf(userId: ObjectId) {
  const [all, homes, lists] = await Promise.all([
    books().find({ userId }).sort({ createdAt: -1 }).toArray(),
    getPlaces(userId),
    getLists(userId),
  ]);
  const listName = new Map(lists.map((list) => [list.id, list.name]));
  const row = (book: BookDoc) => {
    const copy = book.copy;
    const nonPhysical = copy?.nonPhysical;
    const read = finishedDays(copy);
    return [
      book.subtitle ? `${book.title}: ${book.subtitle}` : book.title,
      book.authors[0],
      book.authors.slice(1).join(', '),
      book.isbn,
      copy?.rating ? Math.round(copy.rating) : 0,
      book.publisher,
      nonPhysical === 'ebook' || nonPhysical === 'audiobook'
        ? readAs[nonPhysical]
        : book.format && bindings[book.format],
      book.pages,
      book.publishedYear,
      book.firstPublishedYear,
      day(read.at(-1)),
      day(book.createdAt),
      (book.lists ?? []).flatMap((id) => listName.get(id) ?? []).join(', '),
      shelves[copy?.reading ?? 'unread'],
      copy?.review,
      copy?.notes?.join('\n\n'),
      nonPhysical ? 0 : 1,
      day(copy?.started),
      read.length,
      copy?.rating,
      placeName(homes, copy?.place) || copy?.location,
      copy?.status === 'lent'
        ? 'Lent out'
        : copy?.status === 'borrowed'
          ? 'Borrowed'
          : undefined,
      copy?.person,
      book.language,
      book.originalTitle,
      book.translators?.join(', '),
      book.series &&
        (book.series.number
          ? `${book.series.name} #${book.series.number}`
          : book.series.name),
      copy?.quotes?.join('\n\n'),
    ];
  };
  return [columns, ...all.map(row)];
}

exportRouter.get('/export', async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  res
    .type('text/csv; charset=utf-8')
    .attachment(`alcove-books-${today}.csv`)
    .send(toCsv(await rowsOf(currentUser(req)._id)));
});
