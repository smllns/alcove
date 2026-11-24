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

  it('keeps the start and page of one already being read', () => {
    const copy = {
      reading: 'reading' as const,
      started: '2026-11-01',
      progress: 40,
    };
    expect(marked(copy, 'reading', DAY)).toMatchObject({
      started: '2026-11-01',
      progress: 40,
    });
  });

  it('begins one read before again today', () => {
    const copy = {
      reading: 'read' as const,
      started: '2025-01-01',
      finished: '2025-02-01',
    };
    expect(marked(copy, 'reading', DAY)).toMatchObject({
      started: DAY,
      finished: undefined,
    });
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

  it('clears the days of one not read', () => {
    const copy = { reading: 'read' as const, finished: '2025-02-01' };
    expect(marked(copy, 'unread', DAY)).toMatchObject({
      started: undefined,
      finished: undefined,
    });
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
