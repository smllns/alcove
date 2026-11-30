import type { Request } from 'express';
import { config } from '../config.js';

// Where the site is, for a link to it sent out (in mail, in a page's card,
// in the sitemap): the site's own address, whatever a request says it came
// from, as a link a stranger had sent could otherwise lead anywhere, or a
// card kept for everyone point there; in development, the dev site the
// request came from, whichever port it's on
export function siteOf(req: Request) {
  const from = req.get('origin') ?? `${req.protocol}://${req.get('host')}`;
  return !config.isProduction && from.startsWith('http://localhost:')
    ? from
    : config.siteUrl;
}
