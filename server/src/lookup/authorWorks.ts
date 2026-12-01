import {
  searchDocs,
  SEARCH_FIELDS,
  toWork,
  type WorkResult,
} from './openLibrary.js';
import { uniqueBy } from '../lib/collections.js';
import { titleKey } from '../lib/text.js';
import { theirOwn, type Found } from './authorship.js';

// A writer's books, from Open Library, the most read first: their own,
// each once, with the year it first came out, for their page. The
// catalogue keeps a translation as a work of its own now and then, and
// collections and box sets beside the books in them; those are left out.

// How many of their books are looked through, and how many kept
const LOOKED = 100;
const KEPT = 30;

// Books gathered from others: "Collected Stories", "Novels 1963–1973",
// "The Complete Works", a box set
const GATHERED =
  /\b(collected|complete|selected|omnibus|box(ed)?\s*set|novels|collection|works)\b/i;

export async function authorWorks(author: string): Promise<WorkResult[]> {
  const docs = await searchDocs<Found>({
    author_key: author,
    sort: 'readinglog',
    limit: String(LOOKED),
    fields: `${SEARCH_FIELDS},author_key`,
  });
  // Theirs (theirOwn), with a year, not gathered from others, each once
  const theirs = docs.filter(
    (doc) =>
      doc.first_publish_year &&
      theirOwn(doc, author) &&
      !GATHERED.test(doc.title),
  );
  return uniqueBy(theirs, (doc) => titleKey(doc.title))
    .slice(0, KEPT)
    .map(toWork);
}
