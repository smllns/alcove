import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express, { type RequestHandler } from 'express';
import helmet from 'helmet';
import { accountRouter } from './account/routes.js';
import { guestsMayLook, loadUser, requireUser } from './auth/middleware.js';
import { authRouter } from './auth/routes.js';
import { booksRouter } from './books/routes.js';
import { config } from './config.js';
import { pingDb } from './db.js';
import { appPage, sitemapPage } from './pages/routes.js';
import { errorHandler, HttpError, notFound } from './lib/errors.js';
import { guestLooks } from './lib/rateLimit.js';
import { lookupRouter } from './lookup/routes.js';
import { listsRouter } from './lists/routes.js';
import { placesRouter } from './places/routes.js';
import { newsRouter } from './news/routes.js';
import { cronRouter } from './push/cronRoutes.js';
import { pushRouter } from './push/routes.js';
import { usersRouter } from './users/routes.js';
import { uploadsRouter } from './uploads/routes.js';

// Writes must be JSON. Browsers can't send cross-site JSON without a CORS
// preflight (which we never allow), so this doubles as CSRF protection
// alongside the SameSite cookie.
// What a guest may look at, without signing in: books and writers (all
// but what's worked out of their own shelves), readers' pages and who
// they follow, what readers wrote of a book, and readers' public lists
const lookingAround = {
  lookup: [/^(?!\/writers\/same\/mine)/],
  users: [
    /^\/search$/,
    /^\/readers\/[^/]+$/,
    /^\/readers\/[^/]+\/(followers|following)$/,
    /^\/books-by$/,
    /^\/reviews$/,
    /^\/books\/[^/]+$/,
  ],
  lists: [/^\/shared(\/[^/]+)?$/],
};
const lookAround = (open: RegExp[]) => [guestLooks, guestsMayLook(open)];

const requireJson: RequestHandler = (req, _res, next) => {
  // Empty bodies (a bare POST /logout) are fine. Browsers send those with
  // Content-Length: 0, which req.is() would count as a non-JSON body.
  const hasBody =
    req.headers['transfer-encoding'] !== undefined ||
    Number(req.headers['content-length'] ?? 0) > 0;
  if (hasBody && !req.is('application/json')) {
    throw new HttpError(
      415,
      'json_required',
      'Send requests as application/json.',
    );
  }
  next();
};

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  // Behind a proxy in production (Render, Railway, Fly…), so req.ip is the real client
  if (config.isProduction) app.set('trust proxy', 1);

  const api = express.Router();
  // Small bodies everywhere, except cover photos (already shrunk in the
  // browser) and books brought over from another site, a batch at a time
  const smallJson = express.json({ limit: '100kb' });
  const photoJson = express.json({ limit: '3mb' });
  const importJson = express.json({ limit: '2mb' });
  const bodyFor = (path: string) =>
    path.startsWith('/uploads/')
      ? photoJson
      : path === '/books/import'
        ? importJson
        : smallJson;
  api.use((req, res, next) => bodyFor(req.path)(req, res, next));
  api.use(cookieParser(), requireJson, loadUser);
  api.get('/health', async (_req, res) => {
    await pingDb();
    res.json({ ok: true });
  });
  api.use('/auth', authRouter);
  api.use('/account', requireUser, accountRouter);
  api.use('/books', requireUser, booksRouter);
  api.use('/lookup', lookAround(lookingAround.lookup), lookupRouter);
  api.use('/lists', lookAround(lookingAround.lists), listsRouter);
  api.use('/places', requireUser, placesRouter);
  api.use('/uploads', requireUser, uploadsRouter);
  api.use('/users', lookAround(lookingAround.users), usersRouter);
  api.use('/news', requireUser, newsRouter);
  api.use('/push', requireUser, pushRouter);
  api.use('/cron', cronRouter);
  api.use(notFound);

  app.use('/api', helmet(), api);

  // In production the same server hands out the built frontend: all of it
  // with `npm start`; on Vercel, where the site's served apart, only the
  // pages that say what's on them (vercel.json sends those here), each
  // saying so (appPage), and the map of them for search engines
  if (config.isProduction) {
    const dist = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '../../dist',
    );
    app.use(helmet({ contentSecurityPolicy: false }));
    // The built scripts and styles, named after what's in them, kept for a
    // year: a new build is new names (vercel.json says the same to Vercel)
    app.use(
      '/assets',
      express.static(path.join(dist, 'assets'), {
        immutable: true,
        maxAge: '1y',
      }),
    );
    app.use(express.static(dist, { index: false }));
    app.get('/sitemap.xml', guestLooks, sitemapPage);
    app.get('/{*path}', guestLooks, appPage(dist));
  }

  app.use(errorHandler);
  return app;
}
