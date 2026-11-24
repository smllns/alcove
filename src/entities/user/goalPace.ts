import { counted } from '@/shared/lib/plural';

// How `read` books stand against a `goal` for `year`: reached; or, the
// year still going, ahead of the pace it needs, behind it or on it, by
// the share of the year gone; or, a past year, how many short
export function pace(
  read: number,
  goal: number,
  year: number,
  now = new Date(),
) {
  if (read >= goal) return 'Goal reached';
  const thisYear = now.getFullYear();
  if (year < thisYear) return `${counted(goal - read, 'book')} short`;
  if (year > thisYear) return '';
  const start = new Date(year, 0, 1).getTime();
  const gone =
    (now.getTime() - start) / (new Date(year + 1, 0, 1).getTime() - start);
  const ahead = read - Math.round(goal * gone);
  if (ahead > 0) return `${counted(ahead, 'book')} ahead of pace`;
  if (ahead < 0) return `${counted(-ahead, 'book')} behind pace`;
  return 'On pace';
}
