import type { Request } from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config.js';
import { HttpError } from './errors.js';

// A limit on how often one IP may ask: `limit` times in `windowMs`, past
// which it's told `message` (as `code`), unless `skip` lets it by
const limiter = (opts: {
  windowMs: number;
  limit: number;
  code: string;
  message: string;
  skip?: (req: Request) => boolean;
}) =>
  rateLimit({
    windowMs: opts.windowMs,
    limit: opts.limit,
    ...(opts.skip && { skip: opts.skip }),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) =>
      next(new HttpError(429, opts.code, opts.message)),
  });

// Slows down password guessing: 20 attempts per 15 minutes per IP, for any
// route that checks a password. Not in the tests, which sign many readers
// up from one place in a moment.
export const passwordAttempts = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  code: 'too_many_attempts',
  message: 'Too many attempts. Try again in a few minutes.',
  skip: () => config.NODE_ENV === 'test',
});

// Guests looking around (a link followed, a page found searching, or a
// crawler going through them all): a page's worth of asking a few times a
// minute, per IP, so nothing can send the catalogue's sites a flood
export const guestLooks = limiter({
  windowMs: 60 * 1000,
  limit: 60,
  code: 'too_many_looks',
  message: 'Looking a little too fast. Give it a minute, or sign in.',
  skip: (req) => Boolean(req.user) || config.NODE_ENV === 'test',
});

// Typing searches as you go; this stops a runaway client, not a person
export const lookupLimit = limiter({
  windowMs: 60 * 1000,
  limit: 90,
  code: 'too_many_lookups',
  message: 'Searching a little too fast. Give it a second.',
});

// Cover photos sent, a few at a time at most
export const uploadLimit = limiter({
  windowMs: 60 * 1000,
  limit: 30,
  code: 'too_many_uploads',
  message: 'That’s a lot of pictures at once. Give it a minute.',
});
