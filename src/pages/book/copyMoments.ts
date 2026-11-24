import {
  ArrowLeftRight,
  BookCheck,
  BookMarked,
  BookOpen,
  BookX,
  Gift,
  Handshake,
  ScrollText,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { sources, ways } from '@/entities/book/acquired';
import { readsOf } from '@/entities/book/reads';
import type { CopyDetails } from '@/entities/book/types';
import { daysFromToday } from '@/shared/lib/dates';
import { counted } from '@/shared/lib/plural';
import { dayName, loanLine } from './copyLines';

// One moment in a copy's story: when (if known), what, pictured, and maybe
// a word more beneath, which may need to stand out: a loan due back soon,
// or late
export type Moment = {
  day?: string;
  icon: LucideIcon;
  what: string;
  more?: { text: string; urgency: 'late' | 'soon' | 'calm' };
};

// Each usual way a book comes, pictured
const wayIcons: Record<string, LucideIcon> = {
  bought: ShoppingBag,
  gift: Gift,
  inherited: ScrollText,
  found: Sparkles,
  swapped: ArrowLeftRight,
};

// How it came: "A gift from Mum", "Bought at a little shop"
function cameMoment(acquired: CopyDetails['acquired']): Moment | null {
  const { how, from, date } = acquired ?? {};
  if (!how && !date) return null;
  const way = ways.find((w) => w.value === how);
  const source = how ? sources[how] : undefined;
  return {
    day: date,
    icon: (how && wayIcons[how]) || BookMarked,
    what: [
      way?.label ?? how ?? 'Came to you',
      source && from && `${source.joiner} ${from}`,
    ]
      .filter(Boolean)
      .join(' '),
  };
}

// Out on loan, with how long until it's due back
function loanMoment(copy: CopyDetails): Moment | null {
  if (copy.status === 'shelf') return null;
  const left = copy.due ? daysFromToday(copy.due) : null;
  const due =
    left === null
      ? null
      : left < 0
        ? `${counted(-left, 'day')} late`
        : left === 0
          ? 'Due back today'
          : `Due back in ${counted(left, 'day')}`;
  return {
    day: copy.since,
    icon: Handshake,
    what: loanLine(copy)!,
    more: due
      ? {
          text: `${due} · ${dayName(copy.due)}`,
          urgency: left! < 0 ? 'late' : left! <= 3 ? 'soon' : 'calm',
        }
      : undefined,
  };
}

// When it was read, each time: begun, and finished or put down (`dated`);
// a time before with neither day kept, said all the same (`undated`)
function readMoments(copy: CopyDetails) {
  const dated: Moment[] = [];
  const undated: Moment[] = [];
  readsOf(copy).forEach((read, i) => {
    const again = i > 0;
    const dnf = read.how === 'dnf';
    if (read.started)
      dated.push({
        day: read.started,
        icon: BookOpen,
        what: again ? 'Began reading again' : 'Started reading',
      });
    if (read.finished)
      dated.push({
        day: read.finished,
        icon: dnf ? BookX : BookCheck,
        what: dnf
          ? 'Put it down unfinished'
          : again
            ? 'Finished reading again'
            : 'Finished reading',
      });
    if (!read.started && !read.finished && read.how !== 'reading')
      undated.push({
        icon: dnf ? BookX : BookCheck,
        what: dnf ? 'Put it down once, unfinished' : 'Read it once before',
      });
  });
  return { dated, undated };
}

// The story of this copy, the latest first: whether it's out on loan, when
// it was read (each time), how it came to the reader. What has no date
// goes where it most likely belongs: a loan latest, reads with no days
// before them, how it came earliest.
export function copyStory(copy: CopyDetails | undefined): Moment[] {
  if (!copy) return [];
  const came = cameMoment(copy.acquired);
  const loan = loanMoment(copy);
  const { dated, undated } = readMoments(copy);
  if (came?.day) dated.push(came);
  if (loan?.day) dated.push(loan);
  dated.sort((a, b) => a.day!.localeCompare(b.day!));
  // Newest first
  return [
    ...(loan && !loan.day ? [loan] : []),
    ...dated.reverse(),
    ...undated,
    ...(came && !came.day ? [came] : []),
  ];
}
