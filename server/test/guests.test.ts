import { describe, expect, it } from 'vitest';
import { api, signUp } from './api.js';
import { stubOpenLibrary } from './sites.js';

// Open Library knows none of the books here
stubOpenLibrary((url) =>
  url.pathname === '/search.json' ? Response.json({ docs: [] }) : undefined,
);

describe('a guest', () => {
  it('sees a reader’s page as far as anyone may, and nothing of their own', async () => {
    const anna = await signUp();
    const year = new Date().getFullYear();
    await api('/books', {
      method: 'POST',
      cookie: anna.cookie,
      body: {
        title: 'Middlemarch',
        authors: ['George Eliot'],
        copy: { status: 'shelf', reading: 'reading', started: `${year}-01-02` },
      },
    });
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { reading: 'everyone', year: 'me' },
    });
    const page = await api(`/users/readers/${anna.username}`);
    expect(page.status).toBe(200);
    expect(page.body.reader).toMatchObject({ you: false, follow: 'none' });
    expect(page.body.reader.shows).toMatchObject({
      reading: true,
      year: false,
    });
    expect(
      page.body.reader.books.map((book: { title: string }) => book.title),
    ).toContain('Middlemarch');
    expect((await api('/users/search?q=' + anna.username)).status).toBe(200);
    expect((await api('/lists/shared?q=anything')).status).toBe(200);
    expect((await api('/lookup/search?q=middlemarch')).status).toBe(200);
  });

  it('is asked to sign in to have anything, or do anything', async () => {
    const anna = await signUp();
    for (const path of ['/books', '/lists', '/places', '/users/feed'])
      expect((await api(path)).status).toBe(401);
    expect((await api('/lookup/writers/same/mine')).status).toBe(401);
    const follow = await api(`/users/readers/${anna.username}/follow`, {
      method: 'POST',
    });
    expect(follow.status).toBe(401);
  });
});
