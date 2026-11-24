import type { BookDoc } from '../db.js';
import type { BookInput } from './schemas.js';

type Copy = NonNullable<BookInput['copy']>;

// How fresh a moment the reader's screen says the copy was put somewhere
// must be, to be taken
const FRESH = 60_000;

// When the copy was put where it is: just now when it's somewhere it
// wasn't (`before`), as the reader's screen has it if that's fresh, or
// otherwise when it was put there before
function placedAt(copy: Copy, before?: BookDoc['copy']) {
  if (!copy.place) return undefined;
  const now = new Date().toISOString();
  if (JSON.stringify(copy.place) === JSON.stringify(before?.place))
    return before?.placedAt ?? now;
  const told = copy.placedAt;
  return told && Math.abs(Date.parse(told) - Date.now()) < FRESH ? told : now;
}

// When the copy was noted as lent or borrowed: just now when it newly is
// (or to someone new), or otherwise when it was before; never for a copy
// at home
function loanedAt(copy: Copy, before?: BookDoc['copy']) {
  if (copy.status !== 'lent' && copy.status !== 'borrowed') return undefined;
  const same = copy.status === before?.status && copy.person === before?.person;
  return (same && before?.loanedAt) || new Date().toISOString();
}

// The copy as it's kept, with when it was put where it is and when it went
// out on loan, from the copy as it was `before`, if it was
export const stamped = (copy: Copy, before?: BookDoc['copy']) => ({
  ...copy,
  placedAt: placedAt(copy, before),
  loanedAt: loanedAt(copy, before),
});
