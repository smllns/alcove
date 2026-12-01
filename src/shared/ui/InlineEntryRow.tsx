import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { RemoveButton } from './ListControls';
import { TextField } from './TextField';

// A field opened in a form for one thing to type in (a new place, a
// picture's link), its button beside it (`action`) and a way to close it:
// Enter does what the button does (`onEnter`) rather than sending the
// whole form. `gap` sets the room between them, the rest is the field's.
export function InlineEntryRow({
  gap,
  onEnter,
  action,
  closeLabel,
  onClose,
  ...field
}: ComponentProps<typeof TextField> & {
  gap: string;
  onEnter: () => void;
  action: ReactNode;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div className={cn('flex items-end pt-5', gap)}>
      <TextField
        {...field}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onEnter();
          }
        }}
      />
      {action}
      <RemoveButton onClick={onClose} label={closeLabel} />
    </div>
  );
}
