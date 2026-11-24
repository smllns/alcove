import { readingStates } from '@/entities/book/reading';
import { endLabel, isOver, OPEN_END_HINT } from '@/entities/book/reads';
import type { ReadingState } from '@/entities/book/types';
import { Choices } from '@/shared/ui/Choices';
import { Collapse } from '@/shared/ui/Collapse';
import { DateField } from '@/shared/ui/DateField';
import type { DraftForm } from './BookForm';
import { startOfSpan } from './dayRange';

// Whether the reader has read it, and from when to when (picked as
// useReadingPick has it). A book read but with
// no finish yet goes under Reading now, so the reader is told so.
export function ReadingFields({
  form,
  onPick,
}: {
  form: DraftForm;
  // Picked: how the form takes it (useReadingPick)
  onPick: (next: ReadingState | '') => void;
}) {
  const reading = form.values['copy.reading'];
  const read = reading === 'read';
  const over = isOver(reading);
  const started = form.values['copy.started'];

  return (
    <div>
      <Choices
        label='Have you read it?'
        options={readingStates}
        value={reading}
        onChange={onPick}
        clearable
      />
      <Collapse open={over || reading === 'reading'}>
        {/* The start comes first, so the finish after it can fold away
            without leaving a gap */}
        <div className='grid gap-x-6 pt-6 sm:grid-cols-2 sm:gap-y-6'>
          <DateField
            past
            label='Started'
            hint='If you remember.'
            {...startOfSpan(form, 'copy.started', 'copy.finished')}
          />
          <Collapse open={over}>
            <DateField
              past
              className='max-sm:pt-6'
              label={endLabel(reading === 'dnf')}
              earliest={started}
              hint={started && read ? OPEN_END_HINT : 'If you remember.'}
              {...form.choice('copy.finished')}
            />
          </Collapse>
        </div>
      </Collapse>
    </div>
  );
}
