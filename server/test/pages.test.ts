import { describe, expect, it } from 'vitest';
import { api, signUp } from './api.js';
import { stubOpenLibrary } from './sites.js';

// Open Library knows none of the books here
stubOpenLibrary(() => Response.json({ docs: [], entries: [] }));

const shell = `<title>alcove</title>
<meta name="description" content="Every book you own." />
<link rel="canonical" href="https://alcove-books.vercel.app/" />
<meta property="og:title" content="alcove" />
<meta
  property="og:description"
  content="Every book you own."
/>
<meta property="og:url" content="https://alcove-books.vercel.app/" />
<meta property="og:image" content="https://alcove-books.vercel.app/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="alcove" />
<meta name="twitter:card" content="summary_large_image" />`;

describe('a page saying what’s on it', () => {
  it('is a reader’s, as far as anyone may see it', async () => {
    const { pageMeta } = await import('../src/pages/meta.js');
    const anna = await signUp();
    const say = (path: string, body: object) =>
      api(path, { method: 'PATCH', cookie: anna.cookie, body });
    await say('/account/name', { name: 'Anna' });
    await say('/account/about', { about: 'Mostly Russians & rain.' });
    await api('/books', {
      method: 'POST',
      cookie: anna.cookie,
      body: {
        title: 'Emma',
        authors: ['Jane Austen'],
        copy: { status: 'shelf' },
      },
    });
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { books: 'everyone' },
    });
    const meta = await pageMeta(`/library/readers/${anna.username}`);
    expect(meta).toMatchObject({ title: 'Anna' });
    expect(meta?.description).toContain('1 book on alcove');
    expect(
      await pageMeta(`/library/readers/${anna.username}/books`),
    ).toMatchObject({
      title: 'Anna’s books',
    });
    expect(await pageMeta('/library/readers/nobody_here')).toBeNull();
    expect(await pageMeta('/library/stats')).toBeNull();
    expect(await pageMeta('/library/authors/Jane%20Austen')).toMatchObject({
      title: 'Jane Austen',
    });
  });

  it('puts what it says in place of alcove’s own card', async () => {
    const { withMeta } = await import('../src/pages/shell.js');
    const page = withMeta(
      shell,
      {
        title: 'Anna',
        description: 'Rain & "Russians"',
        image: 'https://x/a.jpg',
      },
      'https://alcove-books.vercel.app/library/readers/anna',
    );
    expect(page).toContain('<title>Anna · alcove</title>');
    expect(page).toContain('content="Rain &amp; &quot;Russians&quot;"');
    expect(page).toContain('property="og:image" content="https://x/a.jpg"');
    expect(page).toContain(
      'href="https://alcove-books.vercel.app/library/readers/anna"',
    );
    expect(page).not.toContain('og:image:width');
    expect(page).toContain('name="twitter:card" content="summary"');
  });

  it('maps every page anyone may look at, and none they may not', async () => {
    const { sitemap } = await import('../src/pages/sitemap.js');
    const open = await signUp();
    const closed = await signUp();
    for (const reader of [open, closed])
      await api('/books', {
        method: 'POST',
        cookie: reader.cookie,
        body: {
          title: `${reader.username}'s book`,
          authors: [`Writer ${reader.username}`],
          copy: { status: 'shelf' },
        },
      });
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: open.cookie,
      body: { books: 'everyone' },
    });
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: closed.cookie,
      body: { page: 'ask', books: 'everyone' },
    });
    const map = await sitemap('https://alcove.test');
    expect(map).toContain('<loc>https://alcove.test/</loc>');
    expect(map).toContain(`/library/readers/${open.username}</loc>`);
    expect(map).toContain(`/library/readers/${open.username}/books</loc>`);
    expect(map).toContain(
      `/library/authors/${encodeURIComponent(`Writer ${open.username}`)}</loc>`,
    );
    expect(map).not.toContain(closed.username);
  });
});
