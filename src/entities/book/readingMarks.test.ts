import { describe, expect, it } from 'vitest';
import { marked, startedOn } from './readingMarks';

const DAY = '2026-11-18';

describe('marked', () => {
  it('begins a book today', () => {
    expect(marked({ reading: 'unread' }, 'reading', DAY)).toMatchObject({
      reading: 'reading',
      started: DAY,
    });
  });

  it('leaves the start and page of one already being read', () => {
    const copy = {
      reading: 'reading' as const,
      started: '2026-11-01',
      progress: 40,
    };
    expect(marked(copy, 'reading', DAY)).toEqual({
      reading: 'reading',
      started: '2026-11-01',
    });
  });

  it('begins one read before again today, the time before kept', () => {
    const copy = {
      reading: 'read' as const,
      started: '2025-01-01',
      finished: '2025-02-01',
      reads: [{ finished: '2019-05-01' }],
    };
    expect(marked(copy, 'reading', DAY)).toMatchObject({
      started: DAY,
      finished: undefined,
      reads: [
        { finished: '2019-05-01' },
        { started: '2025-01-01', finished: '2025-02-01' },
      ],
    });
  });

  it('puts one down today, at the page it got to', () => {
    const copy = {
      reading: 'reading' as const,
      started: '2026-11-01',
      progress: 80,
    };
    expect(marked(copy, 'dnf', DAY)).toEqual({
      reading: 'dnf',
      started: '2026-11-01',
      finished: DAY,
      progress: 80,
    });
    expect(
      marked({ ...copy, reading: 'dnf', finished: DAY }, 'reading', DAY).reads,
    ).toEqual([{ started: '2026-11-01', finished: DAY, dnf: true }]);
  });

  it('finishes one being read today, from when it was begun', () => {
    const copy = { reading: 'reading' as const, started: '2026-11-01' };
    expect(marked(copy, 'read', DAY)).toEqual({
      reading: 'read',
      started: '2026-11-01',
      finished: DAY,
      progress: undefined,
    });
  });

  it('clears the days of one not read, the time it was read kept', () => {
    const copy = { reading: 'read' as const, finished: '2025-02-01' };
    expect(marked(copy, 'unread', DAY)).toMatchObject({
      started: undefined,
      finished: undefined,
      reads: [{ finished: '2025-02-01' }],
    });
    expect(marked({ reading: 'reading' }, 'unread', DAY).reads).toBeUndefined();
  });
});

describe('startedOn', () => {
  it('clears a finish the new start has moved past', () => {
    expect(startedOn({ finished: '2026-11-01' }, DAY)).toEqual({
      started: DAY,
      finished: undefined,
    });
    expect(startedOn({ finished: '2026-12-01' }, DAY)).toEqual({
      started: DAY,
    });
  });
});
