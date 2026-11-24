import { describe, expect, it } from 'vitest';
import { api, signUp } from './api.js';

describe('reading', () => {
  it('keeps the page a book is on while it’s read, and lets it go once it’s finished', async () => {
    const { cookie } = await signUp();
    const book = {
      title: 'Middlemarch',
      authors: ['George Eliot'],
      pages: 880,
      copy: { status: 'shelf', reading: 'reading', progress: 312 },
    };
    const added = (await api('/books', { method: 'POST', cookie, body: book }))
      .body.book;
    expect(added.copy.progress).toBe(312);
    const finished = await api(`/books/${added.id}`, {
      method: 'PUT',
      cookie,
      body: {
        ...book,
        copy: { ...book.copy, reading: 'read', finished: '2026-01-05' },
      },
    });
    expect(finished.body.book.copy.progress).toBeUndefined();
  });

  it('gives the books being read alone, for the shelves to show first', async () => {
    const { cookie } = await signUp();
    for (const [title, reading] of [
      ['Middlemarch', 'reading'],
      ['Emma', 'read'],
      ['Persuasion', 'unread'],
    ])
      await api('/books', {
        method: 'POST',
        cookie,
        body: {
          title,
          authors: ['Someone'],
          copy: { status: 'shelf', reading },
        },
      });
    const { body } = await api('/books?reading=reading', { cookie });
    expect(body.books.map((b: { title: string }) => b.title)).toEqual([
      'Middlemarch',
    ]);
  });

  it('keeps a goal for the year, shown on the reader’s page where their year is', async () => {
    const anna = await signUp();
    const me = await signUp();
    const year = new Date().getFullYear();
    const set = await api('/account/goal', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { year, books: 30 },
    });
    expect(set.body.user.goals).toEqual({ [year]: 30 });
    // Her year open to everyone, then kept to herself
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { year: 'everyone' },
    });
    const page = async () =>
      (await api(`/users/readers/${anna.username}`, { cookie: me.cookie })).body
        .reader;
    expect((await page()).goal).toBe(30);
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { year: 'me' },
    });
    expect((await page()).goal).toBeNull();
    const cleared = await api('/account/goal', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { year, books: null },
    });
    expect(cleared.body.user.goals).toEqual({});
  });

  it('keeps the times a book was read before, and one put down unfinished', async () => {
    const anna = await signUp();
    const me = await signUp();
    const year = new Date().getFullYear();
    const book = {
      title: 'Circe',
      authors: ['Madeline Miller'],
      copy: {
        status: 'shelf',
        reading: 'read',
        started: `${year}-01-02`,
        finished: `${year}-01-20`,
        reads: [
          { started: '2019-03-01', finished: '2019-03-15' },
          { finished: `${year}-01-01`, dnf: true },
          {},
        ],
      },
    };
    const added = (
      await api('/books', { method: 'POST', cookie: anna.cookie, body: book })
    ).body.book;
    expect(added.copy.reads).toEqual([
      { started: '2019-03-01', finished: '2019-03-15' },
      { finished: `${year}-01-01`, dnf: true },
      {},
    ]);
    const wrong = await api('/books', {
      method: 'POST',
      cookie: anna.cookie,
      body: {
        ...book,
        copy: {
          ...book.copy,
          reads: [{ started: '2020-02-02', finished: '2020-01-01' }],
        },
      },
    });
    expect(wrong.status).toBe(400);
    // Put down: the day it was, and the page it got to, kept
    const dnf = await api('/books', {
      method: 'POST',
      cookie: anna.cookie,
      body: {
        title: 'Ulysses',
        authors: ['James Joyce'],
        copy: {
          status: 'shelf',
          reading: 'dnf',
          started: '2025-05-01',
          finished: '2025-06-01',
          progress: 120,
        },
      },
    });
    expect(dnf.body.book.copy).toMatchObject({
      reading: 'dnf',
      finished: '2025-06-01',
      progress: 120,
    });
    // Her year shows every day she finished it on, not the one she put it down
    await api('/account/privacy', {
      method: 'PATCH',
      cookie: anna.cookie,
      body: { year: 'everyone' },
    });
    const reader = (
      await api(`/users/readers/${anna.username}`, { cookie: me.cookie })
    ).body.reader;
    const circe = reader.books.find(
      (b: { title: string }) => b.title === 'Circe',
    );
    expect(circe.readDays).toEqual(['2019-03-15', `${year}-01-20`]);
  });
});
