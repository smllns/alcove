import type { ObjectId } from 'mongodb';
import type { PlaceRef } from './places.js';

// Where a cover came from: the catalogue (shown from there), a photo the
// reader uploaded, or a catalogue cover a copy was once kept of (no longer
// made: every copy cost one of the storage's few counted operations a
// month). The last two are files in our own storage.
export const coverSources = ['openlibrary', 'upload', 'mirror'] as const;
export type CoverSource = (typeof coverSources)[number];
export const storedCoverSources: CoverSource[] = ['upload', 'mirror'];

// On the reader's shelf, lent to someone, or someone else's book on loan
export const copyStatuses = ['shelf', 'lent', 'borrowed'] as const;
export type CopyStatus = (typeof copyStatuses)[number];
export const copyConditions = ['new', 'good', 'worn', 'battered'] as const;
export type CopyCondition = (typeof copyConditions)[number];
// Read, being read, not yet, or begun and put down for good
export const readingStates = ['read', 'reading', 'unread', 'dnf'] as const;
export type ReadingState = (typeof readingStates)[number];
// How a book the reader doesn't have on their shelves was read: on a
// screen, listened to, borrowed and given back, from a library, or once
// their own and since sold, given away or lost
export const nonPhysicalWays = [
  'ebook',
  'audiobook',
  'borrowed',
  'library',
  'gone',
] as const;
export type NonPhysicalWay = (typeof nonPhysicalWays)[number];

// How the book is bound: in boards, in paper, or pocket-sized
export const bookFormats = ['hardcover', 'paperback', 'pocket'] as const;
export type BookFormat = (typeof bookFormats)[number];

// One time the reader read a book before, its days if they're known, and
// whether they gave up on it
export type PastRead = { started?: string; finished?: string; dnf?: boolean };

// The reader's own copy: where it is, who has it, what they make of it.
// Dates are calendar days (YYYY-MM-DD), not moments.
export type CopyDetails = {
  // Set for a book that isn't on the shelves at all, how it was read
  // instead: it has no place, loan or condition
  nonPhysical?: NonPhysicalWay;
  place?: PlaceRef;
  // The moment it was put there (not a day, unlike the rest), for those
  // put there last to stand last
  placedAt?: string;
  // Free text from before places existed
  location?: string;
  status: CopyStatus;
  // Whether the reader has read it yet, and when: a finish only for a book
  // that's been read (or, for one they didn't finish, when they stopped)
  reading?: ReadingState;
  started?: string;
  finished?: string;
  // The times they read it before this one, the earliest first, as far
  // as they remember each
  reads?: PastRead[];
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
  // The moment it was noted as lent or borrowed (to that person), for how
  // long a loan with no day given has gone on (push/loans.ts); kept here
  // by the server alone
  loanedAt?: string;
  condition?: CopyCondition;
  // What the reader thought of it, in one piece
  review?: string;
  // Things worth saying about it, one at a time
  notes?: string[];
  quotes?: string[];
  // e.g. { label: 'Spotify playlist', url: 'https://open.spotify.com/…' }
  links?: { label?: string; url: string }[];
};

// One book of someone's: a physical copy on their shelves, or one they
// read without having it (copy.nonPhysical)
export type BookDoc = {
  _id: ObjectId;
  userId: ObjectId;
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
  // The ids of the reader's lists it's in
  lists?: string[];
  // What it's about, from the catalogue or in the reader's own words
  description?: string;
  // How readers rate it elsewhere, out of five, as the reader put it: only
  // for a book the catalogue has no ratings for (those are asked afresh)
  averageRating?: number;
  cover?: { url: string; source: CoverSource };
  // Where the details came from, for refreshing them later; and other
  // works the catalogue keeps apart that the reader said are this same
  // book (a translation kept as a book of its own)
  openLibrary?: { work?: string; edition?: string; also?: string[] };
  copy?: CopyDetails;
  // Brought over from another site, in which import (to undo it by)
  importId?: string;
  createdAt: Date;
  updatedAt: Date;
};
