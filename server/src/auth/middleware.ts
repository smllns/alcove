import type { Request, RequestHandler } from 'express';
import { ObjectId } from 'mongodb';
import { HttpError } from '../lib/errors.js';
import { readSession, SESSION_COOKIE } from './sessions.js';
import { findUserById } from './users.js';
import type { UserDoc } from '../db.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserDoc;
      // Id of the session behind this request, when signed in
      sessionId?: string;
    }
  }
}

// Puts the signed-in user (if any) on req.user
export const loadUser: RequestHandler = async (req, res, next) => {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  if (typeof token === 'string' && token) {
    const session = await readSession(token, res);
    if (session) {
      req.user = (await findUserById(session.userId)) ?? undefined;
      req.sessionId = session._id;
    }
  }
  next();
};

// The signed-in user, in a route mounted behind requireUser
export const currentUser = (req: Request) => req.user as UserDoc;

// Their id, the same way
export const currentUserId = (req: Request) => currentUser(req)._id;

const unauthenticated = () =>
  new HttpError(401, 'unauthenticated', 'Please log in first.');

export const requireUser: RequestHandler = (req, _res, next) => {
  if (!req.user) throw unauthenticated();
  next();
};

// Signed in or not: a guest may look (GET) at what `open` lets them, a
// book, a writer, a reader's page, as anyone could who was sent a link or
// found it searching; doing anything asks them to sign in first
export const guestsMayLook =
  (open: RegExp[]): RequestHandler =>
  (req, _res, next) => {
    if (req.user) return next();
    if (req.method !== 'GET' || !open.some((path) => path.test(req.path)))
      throw unauthenticated();
    next();
  };

// No one: who a guest is, where a reader's needed, a reader no one follows
// and with nothing of their own, so they see what anyone may
export const GUEST = new ObjectId('000000000000000000000000');

// Who's asking, in the routes a guest may look at too: the reader signed
// in, or else no one (GUEST)
export const viewerId = (req: Request) => req.user?._id ?? GUEST;
