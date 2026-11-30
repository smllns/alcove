import type { RequestHandler } from 'express';
import { siteOf } from '../lib/site.js';
import { pageMeta } from './meta.js';
import { sitemap } from './sitemap.js';
import { builtPage, withMeta } from './shell.js';

// An address written out safely once, whether it came spelled out already
// ("Jane%20Austen") or not ("Jane Austen")
function spelledOut(path: string) {
  try {
    return encodeURI(decodeURI(path));
  } catch {
    return encodeURI(path);
  }
}

// The app's page for an address, as it's built, saying what's on it where
// it can (pageMeta): the same app, that a link to it or a search for it
// shows for what it is. Whatever goes wrong in working that out, the page
// itself still comes.
export const appPage =
  (dist: string): RequestHandler =>
  async (req, res) => {
    const path = req.path;
    const html = await builtPage(dist, `${req.protocol}://${req.get('host')}`);
    const meta = await pageMeta(path).catch(() => null);
    res
      .set('Cache-Control', 'public, max-age=0, s-maxage=300')
      .type('html')
      .send(meta ? withMeta(html, meta, siteOf(req) + spelledOut(path)) : html);
  };

// The pages anyone may look at, for search engines (sitemap), on the
// site's own address, made afresh an hour at most
export const sitemapPage: RequestHandler = async (req, res) => {
  res
    .set('Cache-Control', 'public, max-age=0, s-maxage=3600')
    .type('application/xml')
    .send(await sitemap(siteOf(req)));
};
