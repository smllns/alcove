import { users } from '../db.js';
import { GUEST } from '../auth/middleware.js';
import { cached } from '../lookup/cache.js';
import { WORK_KEY } from '../lookup/openLibrary.js';
import { workSummary } from '../lookup/work.js';
import { readerBook } from '../users/readerBook.js';
import { readerPage } from '../users/profile.js';

// What a page says of itself to whatever reads it as it comes, before any
// script runs (a messenger making a link's card, a search engine): its
// title, a line about it, and a picture. Only for the pages a guest may
// look at, and only what a guest may see there.
export type Meta = { title: string; description: string; image?: string };

const USERNAME = /^[a-z0-9_]{3,20}$/;
// One of a reader's own books the catalogue doesn't know
const READERS_OWN = /^book-([0-9a-f]{24})$/;

const byline = (authors: string[]) =>
  authors.length ? ` by ${authors.slice(0, 2).join(' and ')}` : '';

// A reader's page, or all their books: who they are, and as much of what
// they read as they let anyone see
async function readerMeta(username: string, books: boolean) {
  if (!USERNAME.test(username)) return null;
  const owner = await users().findOne({ username });
  if (!owner) return null;
  const page = await readerPage(owner, GUEST);
  const name = page.name || `@${page.username}`;
  const count = page.counts.books;
  const reading = page.books.filter((book) => book.reading === 'reading');
  const said = [
    page.about,
    count !== null &&
      `${count.toLocaleString('en')} ${count === 1 ? 'book' : 'books'} on alcove`,
    reading.length > 0 &&
      `Reading ${reading
        .slice(0, 2)
        .map((book) => book.title)
        .join(' and ')}`,
  ].filter(Boolean);
  return {
    title: books ? `${name}’s books` : name,
    description: said.join(' · ') || `${name} on alcove`,
    image: page.avatarUrl ?? undefined,
  };
}

// A book: from the catalogue, or a reader's own the catalogue doesn't know
async function workMeta(workKey: string): Promise<Meta | null> {
  const own = READERS_OWN.exec(workKey);
  const work = own
    ? await readerBook(own[1], GUEST)
    : WORK_KEY.test(workKey)
      ? await cached(`worksummary5:${workKey}`, 7, () =>
          workSummary(workKey),
        ).catch(() => null)
      : null;
  if (!work) return null;
  return {
    title: `${work.title}${byline(work.authors)}`,
    description: `${work.title}${byline(work.authors)}: what readers of alcove make of it, their stars and reviews, and what to read next.`,
    image: work.coverUrl,
  };
}

// A writer, by their name
const authorMeta = (name: string): Meta => ({
  title: name,
  description: `${name}: their life, their books, and how readers of alcove read them.`,
});

// What the page at `path` says of itself, if it's one that says more than
// alcove's own card (index.html)
export async function pageMeta(path: string): Promise<Meta | null> {
  const [, library, kind, key, more] = path.split('/');
  if (library !== 'library' || !key) return null;
  let name: string;
  try {
    name = decodeURIComponent(key);
  } catch {
    return null;
  }
  if (kind === 'readers' && (!more || more === 'books'))
    return readerMeta(name.toLowerCase(), more === 'books');
  if (kind === 'works' && !more) return workMeta(name);
  if (kind === 'authors' && !more) return authorMeta(name);
  return null;
}
