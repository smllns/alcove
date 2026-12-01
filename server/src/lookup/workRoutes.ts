import { Router } from 'express';
import { viewerId } from '../auth/middleware.js';
import { withOwnCopies } from '../books/repository.js';
import { cached } from './cache.js';
import { noneIfMissing, workKeyOf } from './params.js';
import { listsOfWork } from './workLists.js';
import { similarWorks } from './similar.js';
import { cachedWorkSummary } from './work.js';
import { featuredWith } from './featured.js';
import { workEditions } from './editions.js';
import { workRatings } from './workDoc.js';
import { alcoveStars, blended } from './alcoveRatings.js';

// A book in the catalogue: its editions, the book in short, how readers
// rate it, the lists it's in, and books to read next. Mounted inside the
// lookups (routes.ts), behind their limit.
export const workRouter = Router();

workRouter.get('/works/:workKey/editions', async (req, res) => {
  const workKey = workKeyOf(req);
  const editions = await cached(`editions4:${workKey}`, 7, () =>
    workEditions(workKey),
  );
  res.json({ editions });
});

// A work in short (title, writers, cover), for its page opened directly
workRouter.get('/works/:workKey/summary', async (req, res) => {
  res.json({ work: await cachedWorkSummary(workKeyOf(req)) });
});

// How readers rate it: the catalogue's (kept for days, not weeks, as
// ratings come in all the time) and alcove's (as they are now), together
workRouter.get('/works/:workKey/ratings', async (req, res) => {
  const workKey = workKeyOf(req);
  const [theirs, ours] = await Promise.all([
    cached(`ratings1:${workKey}`, 3, () =>
      workRatings(workKey).catch(noneIfMissing),
    ),
    alcoveStars([workKey]),
  ]);
  res.json({ ratings: blended(theirs, ours.get(workKey)) });
});

// The lists every reader sees that the book is in
workRouter.get('/works/:workKey/featured', async (req, res) => {
  res.json({ lists: await featuredWith(workKeyOf(req)) });
});

// Lists on Open Library the book is in (workLists.ts)
workRouter.get('/works/:workKey/lists', async (req, res) => {
  res.json(await listsOfWork(workKeyOf(req)));
});

// Books to read next: on the same themes, and by the same author. The
// catalogue's answer is kept for all readers; which of the books are on
// this reader's shelves already is looked up afresh, with their ids and
// the stars the reader gave them.
workRouter.get('/works/:workKey/similar', async (req, res) => {
  const workKey = workKeyOf(req);
  const similar = (await cached(`similar8:${workKey}`, 7, () =>
    similarWorks(workKey).catch(noneIfMissing),
  )) ?? { alike: [], byAuthor: [] };
  // Both looked up on the shelves at once
  const shelved = await withOwnCopies(viewerId(req), [
    ...similar.alike,
    ...similar.byAuthor,
  ]);
  res.json({
    alike: shelved.slice(0, similar.alike.length),
    byAuthor: shelved.slice(similar.alike.length),
  });
});
