import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { stackClass } from './stackStyles';

// A list's place on the floor (a pile, its name, its count, in the
// floor's three rows), rising in its turn after the ones before it
// (`index`), up to the tenth; set in a `column` of its own where the floor
// is laid out by hand
export function StackPlace({
  index,
  column,
  className,
  children,
}: {
  index: number;
  column?: number;
  className?: string | false;
  children: ReactNode;
}) {
  return (
    <li
      className={cn('animate-rise', stackClass, className)}
      style={{
        animationDelay: `${Math.min(index, 10) * 50}ms`,
        gridColumn: column,
      }}
    >
      {children}
    </li>
  );
}
