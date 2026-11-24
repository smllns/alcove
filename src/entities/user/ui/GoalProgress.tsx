import { cn } from '@/shared/lib/cn';
import { counted } from '@/shared/lib/plural';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { pace } from '../goalPace';

// How a year's reading stands against the goal for it: so many books of
// so many, as a line filling with gold, and, the year still going, how
// that is against the pace it needs (a past year: reached, or how short)
export function GoalProgress({
  read,
  goal,
  year,
  className,
}: {
  read: number;
  goal: number;
  year: number;
  className?: string;
}) {
  return (
    <div className={cn('max-w-md', className)}>
      <p className='flex flex-wrap items-baseline gap-x-2 text-sm'>
        <span className='font-serif text-[1.0625rem] text-ink'>
          {read} of {counted(goal, 'book')}
        </span>
        <span className='text-muted'>{pace(read, goal, year)}</span>
      </p>
      <ProgressBar
        value={read}
        max={goal}
        label={`${read} of ${goal} books read in ${year}`}
        className='mt-2.5'
      />
    </div>
  );
}
