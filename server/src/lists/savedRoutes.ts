import { Router } from 'express';
import { currentUserId } from '../auth/middleware.js';
import { HttpError } from '../lib/errors.js';
import { parseBody, queryText } from '../lib/validation.js';
import { getSaved, saveList, unsaveList } from './saved.js';
import { savedListSchema } from './schemas.js';

// Other readers' lists kept to come back to: all of them, one kept (or
// kept afresh), and one let go. Part of listsRouter.
export const savedRouter = Router();

savedRouter.get('/saved', async (req, res) => {
  res.json({ saved: await getSaved(currentUserId(req)) });
});
savedRouter.put('/saved', async (req, res) => {
  const list = parseBody(savedListSchema, req.body);
  if (!(await saveList(currentUserId(req), list)))
    throw new HttpError(
      409,
      'too_many_saved',
      'That’s a lot of lists kept. Let one go first.',
    );
  res.json({ saved: await getSaved(currentUserId(req)) });
});
savedRouter.delete('/saved', async (req, res) => {
  await unsaveList(
    currentUserId(req),
    queryText(req, 'kind', 20),
    queryText(req, 'ref', 200),
  );
  res.json({ saved: await getSaved(currentUserId(req)) });
});
