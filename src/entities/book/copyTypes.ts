import type { PlaceRef } from '@/entities/place/types';

// The reader's own copy of a book, and the words it's described in: where
// it is, who has it, how far they've read it, what they make of it

// On the reader's shelf, lent to someone, or someone else's book on loan
export type CopyStatus = 'shelf' | 'lent' | 'borrowed';
export type CopyCondition = 'new' | 'good' | 'worn' | 'battered';
// Read, being read, not yet, or begun and put down for good
export type ReadingState = 'read' | 'reading' | 'unread' | 'dnf';
// A time the book was read before, as far as it's remembered
export type PastRead = { started?: string; finished?: string; dnf?: boolean };
// How a book not on the reader's shelves was read: on a screen, listened
// to, borrowed and given back, from a library, or once their own and since
// sold, given away or lost. Mirrors the server.
export type NonPhysicalWay =
  'ebook' | 'audiobook' | 'borrowed' | 'library' | 'gone';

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
  // that's been read (or put down: the day they stopped)
  reading?: ReadingState;
  started?: string;
  finished?: string;
  // The times they read it before this one, the earliest first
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
  condition?: CopyCondition;
  // What the reader thought of it, in one piece
  review?: string;
  // Things worth saying about it, one at a time
  notes?: string[];
  quotes?: string[];
  // e.g. { label: 'Spotify playlist', url: 'https://open.spotify.com/…' }
  links?: { label?: string; url: string }[];
};
