import { ObjectId, type Filter } from 'mongodb';
import { books, storedCoverSources, type BookDoc } from '../db.js';
import { forget, noteBook } from '../users/activity.js';
import { deleteLikesOn } from '../users/reviewLikes.js';
import type { ReadingState } from '../models/books.js';
import type { BookInput } from './schemas.js';
import { stamped } from './copyMoments.js';

// What the client sees of a book
export const toPublicBook = ({
  _id,
  userId: _userId,
  importId: _importId,
  ...book
}: BookDoc) => ({
  ...book,
  id: _id.toHexString(),
  createdAt: book.createdAt.toISOString(),
  updatedAt: book.updatedAt.toISOString(),
});

// A new book as it's kept, added at `at`
export const newBookDoc = (
  userId: ObjectId,
  input: BookInput,
  at = new Date(),
): BookDoc => ({
  _id: new ObjectId(),
  userId,
  ...input,
  copy: input.copy && stamped(input.copy),
  createdAt: at,
  updatedAt: at,
});

// A book added, and told to the reader's followers
export async function addBook(userId: ObjectId, input: BookInput) {
  const book = newBookDoc(userId, input);
  await books().insertOne(book);
  await noteBook(userId, null, book);
  return book;
}

// One page of a reader's books (those being read alone, say), newest
// first; the last id of the page before as `after`, the next one.
export async function listBooks(
  userId: ObjectId,
  opts: { limit: number; after?: ObjectId; reading?: ReadingState },
) {
  const { limit, after, reading } = opts;
  const page = await books()
    .find({
      userId,
      ...(after && { _id: { $lt: after } }),
      ...(reading && { 'copy.reading': reading }),
    })
    .sort({ _id: -1 })
    .limit(limit + 1)
    .toArray();
  const hasMore = page.length > limit;
  const items = hasMore ? page.slice(0, limit) : page;
  return {
    items,
    nextCursor: hasMore ? items.at(-1)!._id.toHexString() : null,
  };
}

// A book on the shelves that looks like the same one: same catalogue work,
// same ISBN, or the same title by the same first author (ignoring case)
export function findSameBook(userId: ObjectId, input: BookInput) {
  const matches: Filter<BookDoc>[] = [
    {
      title: input.title,
      ...(input.authors[0] && { 'authors.0': input.authors[0] }),
    },
  ];
  if (input.openLibrary?.work)
    matches.push({ 'openLibrary.work': input.openLibrary.work });
  if (input.isbn) matches.push({ isbn: input.isbn });
  return books().findOne(
    { userId, $or: matches },
    { sort: { _id: -1 }, collation: { locale: 'en', strength: 2 } },
  );
}

// The reader's copies of the catalogue's `works`, by work key, for those
// they have, the book's own work or one they said is the same book: each
// one's id, and the stars they gave it
export async function ownCopies(userId: ObjectId, works: string[]) {
  const found = await books()
    .find(
      {
        userId,
        $or: [
          { 'openLibrary.work': { $in: works } },
          { 'openLibrary.also': { $in: works } },
        ],
      },
      { projection: { _id: 1, openLibrary: 1, 'copy.rating': 1 } },
    )
    .toArray();
  return new Map(
    found.flatMap((book) => {
      const copy = {
        bookId: book._id.toHexString(),
        rating: book.copy?.rating,
      };
      const keys = [book.openLibrary?.work, ...(book.openLibrary?.also ?? [])];
      return keys.flatMap((key) => (key ? [[key, copy] as const] : []));
    }),
  );
}

// `works` from the catalogue, each with the reader's copy of it, where
// they have one (ownCopies)
export async function withOwnCopies<T extends { workKey: string }>(
  userId: ObjectId,
  works: T[],
) {
  const owned = await ownCopies(
    userId,
    works.map((work) => work.workKey),
  );
  return works.map((work) => ({ ...work, ...owned.get(work.workKey) }));
}

export const findBook = (userId: ObjectId, id: ObjectId) =>
  books().findOne({ _id: id, userId });

// The book as the reader now describes it, everything replaced but when
// it was added. The cover it had stays as it was (a copy we keep, say)
// when it's still the same picture. What changed is told to the reader's
// followers. Null when it isn't theirs.
export async function updateBook(
  userId: ObjectId,
  id: ObjectId,
  input: BookInput,
) {
  const old = await findBook(userId, id);
  if (!old) return null;
  const book: BookDoc = {
    _id: id,
    userId,
    ...input,
    copy: input.copy && stamped(input.copy, old.copy),
    cover: input.cover?.url === old.cover?.url ? old.cover : input.cover,
    createdAt: old.createdAt,
    updatedAt: new Date(),
  };
  await books().replaceOne({ _id: id, userId }, book);
  await noteBook(userId, old, book);
  return { book, old };
}

// What the feeds and the hearts had of the books `ids`, gone with them
export const forgetBooks = (ids: ObjectId[]) =>
  Promise.all([forget({ book: { $in: ids } }), deleteLikesOn(ids)]);

// A book taken off the shelves, with all said of it; null when it isn't
// theirs
export async function deleteBook(userId: ObjectId, id: ObjectId) {
  const book = await books().findOneAndDelete({ _id: id, userId });
  if (book) await forgetBooks([book._id]);
  return book;
}

// The covers in our storage (uploaded photos, copied catalogue covers)
// that a book still shows
export const storedCoversInUse = async (userId: ObjectId) =>
  new Set(await storedCoversWhere({ userId }));

// The same, of the books `filter` finds
export const storedCoversWhere = (filter: Filter<BookDoc>): Promise<string[]> =>
  books().distinct('cover.url', {
    ...filter,
    'cover.source': { $in: storedCoverSources },
  });

// Everything on a reader's shelves, when their account goes
export const deleteAllBooks = (userId: ObjectId) =>
  books().deleteMany({ userId });

export const countBooks = (userId: ObjectId) =>
  books().countDocuments({ userId });
