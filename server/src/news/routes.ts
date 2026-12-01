import { Router, type RequestHandler } from 'express';
import { currentUser } from '../auth/middleware.js';
import { HttpError } from '../lib/errors.js';
import { tellNews } from '../push/messages.js';
import { objectIdOr, parseBody } from '../lib/validation.js';
import {
  isAdmin,
  latestNews,
  rewriteNews,
  unpublishNews,
  writeNews,
} from './repository.js';
import { newsSchema } from './schemas.js';

// alcove's news: read by anyone signed in; written, changed and taken
// down only by those who run alcove

export const newsRouter = Router();

const adminOnly: RequestHandler = (req, _res, next) => {
  if (!isAdmin(currentUser(req)))
    throw new HttpError(403, 'not_admin', 'Only alcove’s team writes news.');
  next();
};

const noSuchNews = () =>
  new HttpError(404, 'not_found', 'There’s no such news.');
const idOf = (raw: unknown) => objectIdOr(raw, noSuchNews);

newsRouter.get('/', async (_req, res) => {
  res.json({ news: await latestNews() });
});

// Written, and told on everyone's devices
newsRouter.post('/', adminOnly, async (req, res) => {
  const written = await writeNews(parseBody(newsSchema, req.body));
  await tellNews(written).catch(() => {});
  res.status(201).json({ news: written });
});

newsRouter.put('/:id', adminOnly, async (req, res) => {
  const done = await rewriteNews(
    idOf(req.params.id),
    parseBody(newsSchema, req.body),
  );
  if (!done) throw noSuchNews();
  res.json({ news: done });
});

newsRouter.delete('/:id', adminOnly, async (req, res) => {
  if (!(await unpublishNews(idOf(req.params.id)))) throw noSuchNews();
  res.status(204).end();
});
