import { describe, expect, it } from 'vitest';
import { seriesSlots } from './seriesSlots';
import type { Book } from './types';

const book = (id: string, series?: Book['series']) =>
  ({ id, title: id, authors: [], series }) as unknown as Book;

describe('seriesSlots', () => {
  it('lays a series out in order, with places for the books missing', () => {
    const third = book('c', { name: 'The Expanse', number: 3 });
    const shelf = [
      book('a', { name: 'the expanse ', number: 1 }),
      third,
      book('x', { name: 'Discworld', number: 2 }),
      book('e', { name: 'The Expanse', number: 5 }),
    ];
    expect(
      seriesSlots(third, shelf).map((slot) => [slot.number, slot.book?.id]),
    ).toEqual([
      [1, 'a'],
      [2, undefined],
      [3, 'c'],
      [4, undefined],
      [5, 'e'],
    ]);
  });

  it('shows only the reader’s own of a long series, and those with no number last', () => {
    const one = book('a', { name: 'Discworld', number: 1 });
    const shelf = [
      one,
      book('b', { name: 'Discworld', number: 40 }),
      book('c', { name: 'Discworld' }),
    ];
    expect(
      seriesSlots(one, shelf).map((slot) => [slot.number, slot.book?.id]),
    ).toEqual([
      [1, 'a'],
      [40, 'b'],
      [undefined, 'c'],
    ]);
  });

  it('is nothing for a book in no series', () => {
    expect(seriesSlots(book('a'), [])).toEqual([]);
  });
});
