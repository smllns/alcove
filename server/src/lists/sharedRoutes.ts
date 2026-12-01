import { Router } from 'express';
import { viewerId } from '../auth/middleware.js';
import { queryText } from '../lib/validation.js';
import { noSuchList } from './errors.js';
import { searchSharedLists, sharedList } from './shared.js';

// Other readers' public lists, found by name and opened (shared.ts); a
// guest may look at them too. Part of listsRouter.
export const sharedRouter = Router();

// Other readers' public lists by name
sharedRouter.get('/shared', async (req, res) => {
  const query = queryText(req, 'q', 100);
  res.json({
    lists:
      query.length < 2 ? [] : await searchSharedLists(query, viewerId(req)),
  });
});

// One public list, its books as any reader may see them
sharedRouter.get('/shared/:id', async (req, res) => {
  const list = await sharedList(req.params.id);
  if (!list) throw noSuchList();
  res.json({ list });
});
