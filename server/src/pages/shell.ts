import { readFile } from 'node:fs/promises';
import type { Meta } from './meta.js';
import { escapedForHtml } from '../lib/text.js';

// The app's one page (index.html, as built), told what a page of it is
// about: its title, the line about it and its picture in place of alcove's
// own, for what reads a page without running it

// Kept once it's been read: it changes only with a new build, and a new
// build is a new server
let shell: Promise<string> | undefined;

// The page as built: from beside the server (npm start), or else from the
// site itself, where the site is served apart from the server (Vercel)
export function builtPage(dist: string, origin: string) {
  shell ??= readFile(`${dist}/index.html`, 'utf8')
    .catch(() =>
      fetch(new URL('/index.html', origin)).then((res) => {
        if (!res.ok) throw new Error(`index.html: ${res.status}`);
        return res.text();
      }),
    )
    .catch((err: unknown) => {
      shell = undefined;
      throw err;
    });
  return shell;
}

// A tag's attribute set afresh, however the tag's laid out over its lines
const set = (html: string, tag: RegExp, value: string) =>
  html.replace(tag, (_, start: string, end: string) => start + value + end);

// The page saying `meta` of itself, at `url`, in place of what alcove says
// of itself; the picture's own size not known, so not said
export function withMeta(html: string, meta: Meta, url: string) {
  const title = escapedForHtml(`${meta.title} · alcove`);
  const description = escapedForHtml(meta.description);
  let page = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  const attr = (name: string, key = 'property') =>
    new RegExp(`(<meta\\s+${key}="${name}"\\s+content=")[^"]*(")`);
  page = set(page, attr('description', 'name'), description);
  page = set(page, attr('og:title'), title);
  page = set(page, attr('og:description'), description);
  page = set(page, attr('og:url'), escapedForHtml(url));
  page = set(
    page,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    escapedForHtml(url),
  );
  if (meta.image) {
    page = set(page, attr('og:image'), escapedForHtml(meta.image));
    page = set(page, attr('og:image:alt'), title);
    page = page.replace(
      /\s*<meta\s+property="og:image:(width|height)"[^>]*>/g,
      '',
    );
    page = set(page, attr('twitter:card', 'name'), 'summary');
  }
  return page;
}
