import { Router } from 'express';
import { lookupLimit } from '../lib/rateLimit.js';
import { queryText } from '../lib/validation.js';
import { viewerId } from '../auth/middleware.js';
import { cached } from './cache.js';
import { titleKey } from '../lib/text.js';
import { sharedBooksMatching } from '../users/sharedBooks.js';
import { listRouter } from './listRoutes.js';
import { aboutRouter } from './aboutRoutes.js';
import { authorRouter } from './authorRoutes.js';
import { workRouter } from './workRoutes.js';
import { cachedAuthors } from './authors.js';
import { bookQuotes } from './wikiquote.js';
import {
  ourEdition,
  rememberFound,
  searchOurs,
  type OurEdition,
} from '../catalogue/repository.js';
import { editionByIsbn } from './editions.js';
import { searchWorks } from './openLibrary.js';
import { cleanIsbn, looksLikeIsbn } from './isbn.js';

// Finding books to add: search the catalogue, then pick an edition.
// Mounted behind guestsMayLook: a guest may look at books and writers.
export const lookupRouter = Router();

lookupRouter.use(lookupLimit);

// The lists every reader sees, and readers' lists on Open Library
lookupRouter.use(listRouter);
// Who wrote a book
lookupRouter.use(authorRouter);
// What a book is about
lookupRouter.use(aboutRouter);
// The rest of what's known of a book: editions, ratings, lists, what next
lookupRouter.use(workRouter);

lookupRouter.get('/search', async (req, res) => {
  const query = String(req.query.q ?? '').trim();
  if (query.length < 2) {
    res.json({ results: [], isbnEdition: null, ours: [] });
    return;
  }
  const key = query.toLowerCase();
  const works = () => cached(`search9:${key}`, 3, () => searchWorks(query));
  const isIsbn = looksLikeIsbn(query);

  // Open Library's works, and for words alcove's own, asked for at once:
  // printings readers added that Open Library doesn't know, and books other
  // readers keep that the catalogue doesn't know (after its own, each with
  // all that's said of it)
  const [found, printings, shared] = await Promise.all([
    works(),
    isIsbn ? [] : searchOurs(query),
    isIsbn ? [] : sharedBooksMatching(query, viewerId(req)).catch(() => []),
  ]);
  let ours: OurEdition[] = printings;
  // An ISBN points at one exact edition; fetch it so the form can use it as
  // is, and keep it in alcove's own catalogue; and for one it doesn't know,
  // the printing a reader added
  let isbnEdition = null;
  if (isIsbn) {
    isbnEdition = await cached(`isbn3:${cleanIsbn(query)}`, 30, () =>
      editionByIsbn(query),
    ).catch(() => null);
    if (isbnEdition)
      await rememberFound([
        { ...isbnEdition, isbn: isbnEdition.isbn ?? query },
      ]);
    const edition = found.length ? null : await ourEdition(query);
    ours = edition ? [edition] : [];
  }
  const known = new Set(found.map((work) => titleKey(work.title)));
  const results = [
    ...found,
    ...shared.filter((work) => !known.has(titleKey(work.title))),
  ];
  res.json({ results, isbnEdition, ours });
});

// Writers by name, for the search over everything
lookupRouter.get('/authors', async (req, res) => {
  const query = queryText(req, 'q', 100);
  if (query.length < 2) {
    res.json({ authors: [] });
    return;
  }
  res.json({ authors: await cachedAuthors(query) });
});

// Lines from the book, from Wikiquote, to keep among the reader's own
// quotes. Nothing found is an answer too; only a failure isn't kept.
lookupRouter.get('/quotes', async (req, res) => {
  const title = queryText(req, 'title', 300);
  const author = queryText(req, 'author', 120);
  if (!title) {
    res.json({ quotes: [], source: null });
    return;
  }
  const key = `${title}|${author}`.toLowerCase();
  res.json(await cached(`quotes1:${key}`, 30, () => bookQuotes(title, author)));
});
