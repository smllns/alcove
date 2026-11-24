import { readingStates } from '@/entities/book/reading';
import { Choices } from '@/shared/ui/Choices';
import { Collapse } from '@/shared/ui/Collapse';
import { DateField } from '@/shared/ui/DateField';
import { today } from '@/shared/lib/dates';
import type { DraftForm } from './BookForm';
import { startOfSpan } from './dayRange';

// Whether the reader has read it, and from when to when: one marked as
// being read begun today, unless a start is given. A book read but with
// no finish yet goes under Reading now, so the reader is told so.
export function ReadingFields({ form }: { form: DraftForm }) {
  const reading = form.values['copy.reading'];
  const read = reading === 'read';
  const started = form.values['copy.started'];

  return (
    <div>
      <Choices
        label='Have you read it?'
        options={readingStates}
        value={reading}
        onChange={(next) => {
          form.setValue('copy.reading', next);
          if (next === 'reading' && !started)
            form.setValue('copy.started', today());
        }}
        clearable
      />
      <Collapse open={read || reading === 'reading'}>
        {/* The start comes first, so the finish after it can fold away
            without leaving a gap */}
        <div className='grid gap-x-6 pt-6 sm:grid-cols-2 sm:gap-y-6'>
          <DateField
            past
            label='Started'
            hint='If you remember.'
            {...startOfSpan(form, 'copy.started', 'copy.finished')}
          />
          <Collapse open={read}>
            <DateField
              past
              className='max-sm:pt-6'
              label='Finished'
              earliest={started}
              hint={
                started
                  ? 'If left empty, it goes under Reading now.'
                  : 'If you remember.'
              }
              {...form.choice('copy.finished')}
            />
          </Collapse>
        </div>
      </Collapse>
    </div>
  );
}
