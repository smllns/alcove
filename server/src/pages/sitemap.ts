import { books, users } from '../db.js';
import { workKeyOf } from '../books/shelvedWork.js';
import { strangersSee } from '../users/privacy.js';
import { escapedForHtml } from '../lib/text.js';

// The pages anyone may look at, for search engines to find: the start
// page, every reader's page that's open, all the books of those who let
// anyone see them, and those books and their writers. Nothing a guest
// wouldn't see.

// As many books as are listed: well inside a sitemap's 50,000 addresses
const MOST_BOOKS = 20_000;

export async function sitemap(site: string) {
  const [open, seen] = await Promise.all([
    users()
      .find(
        { username: { $exists: true }, 'privacy.page': { $ne: 'ask' } },
        { projection: { username: 1 } },
      )
      .toArray(),
    strangersSee('books'),
  ]);
  const shown = await books()
    .find(seen, {
      projection: { userId: 1, authors: 1, openLibrary: 1 },
      limit: MOST_BOOKS,
    })
    .toArray();
  // Their books' page, for those whose books anyone may see
  const withBooks = new Set(shown.map((book) => book.userId.toHexString()));
  const paths = [
    '/',
    ...open.flatMap((user) => [
      `/library/readers/${user.username}`,
      ...(withBooks.has(user._id.toHexString())
        ? [`/library/readers/${user.username}/books`]
        : []),
    ]),
    ...new Set(shown.map((book) => `/library/works/${workKeyOf(book)}`)),
    ...new Set(
      shown.flatMap((book) =>
        book.authors[0]
          ? [`/library/authors/${encodeURIComponent(book.authors[0])}`]
          : [],
      ),
    ),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(
      (path) => `  <url><loc>${escapedForHtml(site + path)}</loc></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');
}
