import { books, type BookDoc } from '../db.js';
import { pushTo, type Message } from './send.js';

// Reminders of books away from home and books borrowed, once a day (a cron
// job asks: push/cronRoutes.ts). A loan with a day agreed: on that day (a
// borrowed book the day before too), and every two weeks once it's past.
// One without: every month it goes on, counted from the day it was lent
// (or, not given, from when it was noted as lent).

const DAY_MS = 24 * 60 * 60 * 1000;
// How often a loan running late, or one with no day agreed, is told of
const LATE_EVERY = 14;
const LONG_EVERY = 30;

// Whole days from `from` to `to`, both calendar days (YYYY-MM-DD)
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

// So many days in weeks or months: "a week", "3 months"
const spanOf = (days: number, length: number, unit: string) => {
  const n = Math.round(days / length);
  return n === 1 ? `a ${unit}` : `${n} ${unit}s`;
};

// What to tell the reader of their copy today (YYYY-MM-DD), if anything
export function loanReminder(book: BookDoc, today: string): Message | null {
  const copy = book.copy;
  const lent = copy?.status === 'lent';
  if (!copy || (!lent && copy.status !== 'borrowed')) return null;
  const who = copy.person?.trim();
  const title = book.title;
  const at = {
    url: `/library/books/${book._id.toHexString()}`,
    tag: `loan-${book._id.toHexString()}`,
  };
  if (copy.due) {
    const late = daysBetween(copy.due, today);
    if (late === -1 && !lent)
      return {
        title: `${title} is due back tomorrow`,
        body: who && `To ${who}.`,
        ...at,
      };
    if (late === 0)
      return {
        title: `${title} is due back today`,
        body: who && (lent ? `${who} has it.` : `To ${who}.`),
        ...at,
      };
    if (late > 0 && late % LATE_EVERY === 0)
      return {
        title: `${title} was due back ${spanOf(late, 7, 'week')} ago`,
        body: who && (lent ? `${who} still has it.` : `It’s ${who}’s.`),
        ...at,
      };
    return null;
  }
  const from = copy.since ?? copy.loanedAt?.slice(0, 10);
  if (!from) return null;
  const long = daysBetween(from, today);
  if (long <= 0 || long % LONG_EVERY !== 0) return null;
  return lent
    ? {
        title: `${who ?? 'Someone'} has had ${title} for ${spanOf(long, LONG_EVERY, 'month')}`,
        ...at,
      }
    : {
        title: `You’ve had ${title} for ${spanOf(long, LONG_EVERY, 'month')}`,
        body: who && `It’s ${who}’s.`,
        ...at,
      };
}

// Today's reminders, to each reader's devices; how many were due
export async function remindOfLoans(
  today = new Date().toISOString().slice(0, 10),
) {
  const away = await books()
    .find(
      { 'copy.status': { $in: ['lent', 'borrowed'] } },
      { projection: { userId: 1, title: 1, copy: 1 } },
    )
    .toArray();
  const due = away.flatMap((book) => {
    const message = loanReminder(book, today);
    return message ? [{ book, message }] : [];
  });
  await Promise.all(
    due.map(({ book, message }) => pushTo({ userId: book.userId }, message)),
  );
  return due.length;
}
