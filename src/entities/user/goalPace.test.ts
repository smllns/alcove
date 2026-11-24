import { describe, expect, it } from 'vitest';
import { pace } from './goalPace';

describe('a reading goal’s pace', () => {
  const midYear = new Date(2026, 6, 2);
  it('says how a year still going stands against the pace it needs', () => {
    expect(pace(15, 30, 2026, midYear)).toBe('On pace');
    expect(pace(18, 30, 2026, midYear)).toBe('3 books ahead of pace');
    expect(pace(14, 30, 2026, midYear)).toBe('1 book behind pace');
    expect(pace(30, 30, 2026, midYear)).toBe('Goal reached');
  });
  it('says how short a past year fell', () => {
    expect(pace(25, 30, 2025, midYear)).toBe('5 books short');
  });
});
