import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import { smallInputText } from './fieldStyles';

// A short whole number typed on a line (a page, a count of books): the
// phone's number pad, and only digits taken, given back as typed
export function NumberInput({
  onDigits,
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'onChange'> & {
  onDigits: (digits: string) => void;
}) {
  return (
    <input
      inputMode='numeric'
      pattern='[0-9]*'
      onChange={(e) => onDigits(e.target.value.replace(/\D/g, ''))}
      className={cn(
        'w-16 border-b border-line bg-transparent text-center font-serif text-ink outline-none transition-colors duration-300 ease-soft focus:border-ink',
        smallInputText,
        className,
      )}
      {...props}
    />
  );
}
