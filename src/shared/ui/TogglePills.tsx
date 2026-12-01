import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { choiceClass } from './buttonStyles';
import { labelClass } from './fieldStyles';

type Pill = {
  key: string;
  label: ReactNode;
  on: boolean;
  title?: string;
  disabled?: boolean;
};

// A labelled row of pills to toggle on and off (lists a book's in, its
// genres), each styled further by `pillClassName`; `last` ends the row (a
// way to add one's own), `children` go under it
export function TogglePills({
  legend,
  pills,
  onToggle,
  pillClassName,
  last,
  className,
  children,
}: {
  legend: string;
  pills: Pill[];
  onToggle: (key: string) => void;
  pillClassName: string;
  last?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <fieldset className={className}>
      <legend className={cn('mb-3', labelClass)}>{legend}</legend>
      <div className='flex flex-wrap items-center gap-2'>
        {pills.map(({ key, label, on, title, disabled }) => (
          <button
            key={key}
            type='button'
            aria-pressed={on}
            onClick={() => onToggle(key)}
            disabled={disabled}
            title={title}
            className={cn(choiceClass(on), pillClassName)}
          >
            {label}
          </button>
        ))}
        {last}
      </div>
      {children}
    </fieldset>
  );
}
