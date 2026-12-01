// Answers from Open Library, kept for a while so repeat searches are instant
export type LookupCacheDoc = {
  _id: string;
  value: unknown;
  // Gone once this passes (Mongo deletes it)
  expiresAt: Date;
  // For an answer kept past its time (cachedStale): when it's due to be
  // asked afresh
  freshUntil?: Date;
};

// A name a writer goes by, and their item on Wikidata (lookup/writerNames.ts)
export type WriterNameDoc = { _id: string; item: string; at: Date };
