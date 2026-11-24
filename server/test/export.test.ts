import { describe, expect, it } from 'vitest';
import { api, apiUrl, signUp } from './api.js';

describe('a library taken away', () => {
  it('is every book as Goodreads lays out its export, with where each lives', async () => {
    const { cookie } = await signUp();
    const { body } = await api('/places', {
      method: 'PUT',
      cookie,
      body: {
        homes: [
          {
            name: 'Flat',
            rooms: [{ name: 'Study', units: [{ name: 'Case', shelves: [] }] }],
          },
        ],
      },
    });
    const home = body.homes[0];
    await api('/books', {
      method: 'POST',
      cookie,
      body: {
        title: 'Свое место',
        authors: ['Анни Эрно', 'Second, "Writer"'],
        isbn: '9785907143883',
        pages: 128,
        copy: {
          status: 'lent',
          person: 'Dan',
          reading: 'read',
          finished: '2026-03-02',
          rating: 4.5,
          review: 'Short, and\nperfect.',
          place: { home: home.id, room: home.rooms[0].id },
        },
      },
    });
    const res = await fetch(apiUrl('/books/export'), {
      headers: { Cookie: cookie },
    });
    expect(res.headers.get('content-disposition')).toMatch(
      /attachment; filename="?alcove-books-\d{4}-\d{2}-\d{2}\.csv/,
    );
    const text = (await res.text()).replace(/^\uFEFF/, '');
    const header = text.split('\r\n')[0];
    expect(header).toMatch(
      /^Title,Author,Additional Authors,ISBN13,My Rating,/,
    );
    expect(header).toContain('Exclusive Shelf');
    expect(header).toContain('Owned Copies');
    // Quoted where a value has a comma, a quote or a line break in it
    for (const said of [
      'Свое место,Анни Эрно,"Second, ""Writer""",9785907143883,5,',
      ',2026/03/02,',
      ',read,"Short, and\nperfect.",',
      ',1,,1,4.5,Flat › Study,Lent out,Dan,',
    ])
      expect(text).toContain(said);
  });
});
