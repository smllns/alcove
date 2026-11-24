import type { PlaceRef } from '@/entities/place/types';

// One of the reader's books: a physical copy on their shelves, or one they
// read without having it (copy.nonPhysical). Mirrors toPublicBook on the
// server.
export type Book = {
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  isbn?: string;
  publisher?: string;
  // The year the book first came out, in any edition; and the year of
  // this copy's edition
  firstPublishedYear?: number;
  publishedYear?: number;
  pages?: number;
  language?: string;
  originalLanguage?: string;
  originalTitle?: string;
  translators?: string[];
  series?: { name: string; number?: number };
  format?: BookFormat;
  genres?: string[];
  // The ids of the reader's lists it's in (entities/list)
  lists?: string[];
  // What it's about, from the catalogue or in the reader's own words
  description?: string;
  // How readers rate it elsewhere, out of five, as the reader put it: only
  // for a book the catalogue has no ratings for (those are asked afresh)
  averageRating?: number;
  cover?: BookCover;
  // Where its details came from; and other works the catalogue keeps apart
  // that the reader said are this same book (a translation)
  openLibrary?: { work?: string; edition?: string; also?: string[] };
  copy?: CopyDetails;
  createdAt: string;
  updatedAt: string;
};

export type BookCover = {
  url: string;
  // The catalogue (shown from there), a photo the reader took, or a
  // catalogue cover a copy was once kept of. Mirrors the server.
  source: 'openlibrary' | 'upload' | 'mirror';
};

// On the reader's shelf, lent to someone, or someone else's book on loan
export type CopyStatus = 'shelf' | 'lent' | 'borrowed';
export type CopyCondition = 'new' | 'good' | 'worn' | 'battered';
export type ReadingState = 'read' | 'reading' | 'unread';
// How a book not on the reader's shelves was read: on a screen, listened
// to, borrowed and given back, from a library, or once their own and since
// sold, given away or lost. Mirrors the server.
export type NonPhysicalWay =
  'ebook' | 'audiobook' | 'borrowed' | 'library' | 'gone';

// How the book is bound: in boards, in paper, or pocket-sized. Mirrors the
// server.
export type BookFormat = 'hardcover' | 'paperback' | 'pocket';

// The reader's own copy. Mirrors CopyDetails on the server; dates are
// calendar days, YYYY-MM-DD.
export type CopyDetails = {
  // Set for a book that isn't on the shelves at all, how it was read
  // instead: it has no place, loan or condition
  nonPhysical?: NonPhysicalWay;
  place?: PlaceRef;
  // When it was put there (a moment), for those put there last to stand
  // last
  placedAt?: string;
  // Free text from before places existed
  location?: string;
  status: CopyStatus;
  // Whether the reader has read it yet, and when: a finish only for a book
  // that's been read
  reading?: ReadingState;
  started?: string;
  finished?: string;
  // The page they've got to, while they're reading it
  progress?: number;
  // Stars out of five, in halves
  rating?: number;
  // How it came to the reader: 'bought', 'gift', … or their own words
  acquired?: { how?: string; from?: string; date?: string };
  // Who it's lent to, or borrowed from
  person?: string;
  since?: string;
  due?: string;
  condition?: CopyCondition;
  // What the reader thought of it, in one piece
  review?: string;
  // Things worth saying about it, one at a time
  notes?: string[];
  quotes?: string[];
  // e.g. { label: 'Spotify playlist', url: 'https://open.spotify.com/…' }
  links?: { label?: string; url: string }[];
};

// What's sent to create a book
export type BookInput = Omit<Book, 'id' | 'createdAt' | 'updatedAt'> & {
  // Add it even though the same book is already on the shelves
  anotherCopy?: boolean;
  // The book typed into lists by hand (typed-…) this is a copy of, to take
  // its place there
  typed?: string;
};

// A book wanted that the catalogue doesn't have, typed in by hand and kept
// in a list (typed-…): all there is to say of the book, none of a copy.
// Mirrors WantedBook on the server.
export type WantedBook = Omit<
  BookInput,
  'copy' | 'lists' | 'openLibrary' | 'anotherCopy' | 'typed'
>;
export type WantedDetails = Omit<WantedBook, 'title' | 'authors'>;

// From the catalogue: a book in general, across all its editions
export type CatalogueWork = {
  workKey: string;
  title: string;
  subtitle?: string;
  authors: string[];
  firstPublishYear?: number;
  coverUrl?: string;
  editionCount: number;
  // How the catalogue's readers rate it, out of five, if they have
  averageRating?: number;
  // One in a list: when it was put in, if that's known
  addedAt?: string;
  // One kept in a list as it came from another site: its ISBN, if any
  isbn?: string;
  // One typed in by hand: everything said of it
  details?: WantedDetails;
};

// A writer the catalogue knows, as a search finds them. Mirrors
// AuthorResult in server/src/lookup/authors.ts.
export type AuthorFound = {
  key: string;
  name: string;
  born?: string;
  died?: string;
  // Their best-known book, and how many they wrote
  topWork?: string;
  workCount: number;
};

// One of the lists every reader sees under their own, and its books.
// Mirrors featured.ts on the server.
export type FeaturedList = { id: string; name: string };
// One holding a book, with how many books it holds
export type FeaturedHolding = FeaturedList & { books: number };
export type FeaturedBooks = FeaturedList & {
  description?: string;
  works: CatalogueWork[];
};

// A list a reader made on Open Library (found by its name, or holding a
// book): whose it is there, its id, its name, how many books it holds;
// found, whether its books can be shown here, once that's known
export type ReadersList = {
  owner: string;
  id: string;
  name: string;
  books: number;
  readable?: boolean;
};

// A page of a reader's list's books (ReadersList), whether there are more,
// and how many it holds, when Open Library says; the first, with what the
// list's called and what its maker says of it, when Open Library tells
export type ReadersListPage = {
  name?: string;
  description?: string;
  works: CatalogueWork[];
  more: boolean;
  books?: number;
};

// Who wrote a book, as the catalogue knows them. `wikipedia`: the article
// the lines about them come from, when they do, to credit.
// Who wrote a book. `key`: theirs in the catalogue, unless only Wikipedia
// knows them; `bioLanguage`: what the lines about them are written in,
// when they're from Wikipedia ("en", "ru")
export type CatalogueAuthor = {
  key?: string;
  name: string;
  born?: number;
  died?: number;
  bio?: string;
  photoUrl?: string;
  wikipedia?: string;
  bioLanguage?: string;
  // Their item on Wikidata: found, the server knows the name it was found
  // by as theirs (sameWriters)
  item?: string;
};

// A book to read next, and its id if it's on the reader's shelves already,
// with the stars they gave it, if they have
export type SimilarBook = CatalogueWork & { bookId?: string; rating?: number };

// What the page for adding a book may be opened with: one already found in
// the catalogue (a book to read next, say), to start from its details, and
// the printing an ISBN found, if it was found so; or words to search the
// catalogue for (a book kept only by its title)
export type AddBookState = {
  work?: CatalogueWork;
  isbnEdition?: CatalogueEdition;
  query?: string;
  // Only to be kept in this list (by id), not added to the library
  into?: string;
  // Typed in by hand straight away, begun with this title
  byHand?: string;
};

// From the catalogue: one specific printing
export type CatalogueEdition = {
  editionKey: string;
  title: string;
  subtitle?: string;
  isbn?: string;
  publisher?: string;
  publishedYear?: number;
  pages?: number;
  language?: string;
  format?: BookFormat;
  coverUrl?: string;
};

// How the catalogue's readers rate a book: the average out of five, and
// how many of them rated it
// How readers rate a book: the catalogue's and alcove's together, and how
// many of them gave it here
export type CatalogueRatings = {
  average: number;
  count: number;
  alcove?: number;
};
