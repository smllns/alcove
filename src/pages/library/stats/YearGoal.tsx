import { useState } from 'react';
import { Target } from 'lucide-react';
import { updateGoal } from '@/entities/user/api';
import { GoalProgress } from '@/entities/user/ui/GoalProgress';
import { useAuth } from '@/entities/user/useAuth';
import { useUserChange } from '@/entities/user/useUserChange';
import { cn } from '@/shared/lib/cn';
import { textLinkClass } from '@/shared/ui/buttonStyles';
import { Button } from '@/shared/ui/Button';
import { labelClass } from '@/shared/ui/fieldStyles';
import { NumberInput } from '@/shared/ui/NumberInput';
import { FormError } from '@/shared/ui/FormError';

// The reader's goal for the year shown: how it stands (GoalProgress), and
// a way to change it or take it away; with none, for this year, a way to
// set one. Written in right here, how many books, kept on Enter or Save.
// A past year with no goal says nothing of goals.
export function YearGoal({ year, read }: { year: number; read: number }) {
  const goal = useAuth().user?.goals[year];
  const { error, run } = useUserChange('That goal didn’t save.');
  const [typed, setTyped] = useState<string | null>(null);
  if (!goal && year !== new Date().getFullYear() && typed === null) return null;
  const save = (books: number | null) => {
    setTyped(null);
    void run(() => updateGoal(year, books));
  };

  return (
    <div className='mt-6'>
      {typed !== null ? (
        <form
          className='flex flex-wrap items-center gap-x-3 gap-y-2'
          onSubmit={(e) => {
            e.preventDefault();
            save(Number(typed) || null);
          }}
        >
          <label htmlFor='year-goal' className={labelClass}>
            Books to read in {year}
          </label>
          <NumberInput
            id='year-goal'
            autoFocus
            value={typed}
            onDigits={setTyped}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setTyped(null);
            }}
          />
          <Button type='submit' variant='pill'>
            Save
          </Button>
          {goal && (
            <button
              type='button'
              onClick={() => save(null)}
              className={cn('text-sm text-muted', textLinkClass)}
            >
              No goal
            </button>
          )}
        </form>
      ) : goal ? (
        <div className='flex flex-wrap items-end gap-x-6 gap-y-2'>
          <GoalProgress
            read={read}
            goal={goal}
            year={year}
            className='min-w-56 flex-1'
          />
          <button
            type='button'
            onClick={() => setTyped(String(goal))}
            className={cn('text-sm text-muted', textLinkClass)}
          >
            Change goal
          </button>
        </div>
      ) : (
        <Button variant='pill' onClick={() => setTyped('')}>
          <Target size={15} />
          Set a goal for {year}
        </Button>
      )}
      <FormError message={error} small className='mt-2' />
    </div>
  );
}
