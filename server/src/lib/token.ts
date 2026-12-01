import { createHash, randomBytes } from 'node:crypto';

// Random tokens handed out (a session's cookie, a link to set a new
// password), of which only a hash is kept, so a leaked database can't be
// used to sign in

// A new token, 32 random bytes, safe in a cookie or an address
export const newToken = () => randomBytes(32).toString('base64url');

// What's kept of a token: its SHA-256
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
