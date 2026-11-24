import { describe, expect, it } from 'vitest';
import { everRead, finishedDays, readsOf } from './reads';

describe('reads', () => {
  const copy = {
    reading: 'reading' as const,
    started: '2026-11-01',
    reads: [
      { started: '2019-01-01', finished: '2019-02-01' },
      { started: '2023-03-01', finished: '2023-03-09', dnf: true },
    ],
  };

  it('lists every time, the earliest first, this one last', () => {
    expect(readsOf(copy).map((read) => read.how)).toEqual([
      'read',
      'dnf',
      'reading',
    ]);
  });

  it('finishes only on the days it was read to the end', () => {
    expect(finishedDays(copy)).toEqual(['2019-02-01']);
    expect(
      finishedDays({ ...copy, reading: 'read', finished: '2026-11-20' }),
    ).toEqual(['2019-02-01', '2026-11-20']);
  });

  it('knows a book read once before, however it stands now', () => {
    expect(everRead(copy)).toBe(true);
    expect(everRead({ reading: 'dnf', finished: '2026-01-01' })).toBe(false);
  });
});
