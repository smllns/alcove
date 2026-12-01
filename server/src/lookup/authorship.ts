import type { SearchDoc } from './openLibrary.js';

// Whose a book the catalogue's search finds is: a writer's own, or one
// they're only among the names on

// A book found, with its writers' keys, and its subjects where they're
// asked for
export type Found = SearchDoc & { author_key?: string[]; subject?: string[] };

// Books by more than a few people are anthologies, not the author's own
export const ownBook = (doc: SearchDoc) => (doc.author_name?.length ?? 0) <= 3;

// One of `author`'s own: they come first among its authors (not a box
// set's last), and alone, unless it's been printed more than once (a
// translation kept as a work of its own names its translator too)
export const theirOwn = (doc: Found, author: string) =>
  doc.author_key?.[0] === author &&
  (doc.author_key.length === 1 || (doc.edition_count ?? 1) > 1) &&
  ownBook(doc);
