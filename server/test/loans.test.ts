import { ObjectId } from 'mongodb';
import { describe, expect, it } from 'vitest';
import type { BookDoc, CopyDetails } from '../src/db.js';
import { loanReminder } from '../src/push/loans.js';

const book = (copy: Partial<CopyDetails>): BookDoc => ({
  _id: new ObjectId(),
  userId: new ObjectId(),
  title: 'The Bell Jar',
  authors: ['Sylvia Plath'],
  copy: { status: 'lent', person: 'Dan', ...copy },
  createdAt: new Date(),
  updatedAt: new Date(),
});
const title = (copy: Partial<CopyDetails>, today: string) =>
  loanReminder(book(copy), today)?.title ?? null;

describe('reminders of loans', () => {
  it('come on the day agreed, and every two weeks once it’s past', () => {
    const lent = { due: '2026-12-01' };
    expect(title(lent, '2026-11-30')).toBeNull();
    expect(title(lent, '2026-12-01')).toBe('The Bell Jar is due back today');
    expect(title(lent, '2026-12-08')).toBeNull();
    expect(title(lent, '2026-12-15')).toBe(
      'The Bell Jar was due back 2 weeks ago',
    );
    // Borrowed: the day before too
    expect(title({ ...lent, status: 'borrowed' }, '2026-11-30')).toBe(
      'The Bell Jar is due back tomorrow',
    );
  });

  it('come every month for a loan with no day agreed', () => {
    expect(title({ since: '2026-10-01' }, '2026-10-31')).toBe(
      'Dan has had The Bell Jar for a month',
    );
    expect(title({ since: '2026-10-01' }, '2026-11-01')).toBeNull();
    // Counted from when it was noted as lent, with no day given
    expect(
      title(
        { status: 'borrowed', loanedAt: '2026-09-01T10:00:00.000Z' },
        '2026-10-31',
      ),
    ).toBe('You’ve had The Bell Jar for 2 months');
    // Nothing for a book at home
    expect(title({ status: 'shelf', since: '2026-10-01' }, '2026-10-31')).toBe(
      null,
    );
  });
});
