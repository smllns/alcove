import { BookX } from 'lucide-react';
import { endLabel } from '@/entities/book/reads';
import { ChoiceToggle } from '@/shared/ui/ChoiceToggle';
import { Collapse } from '@/shared/ui/Collapse';
import { DateField } from '@/shared/ui/DateField';
import { labelClass } from '@/shared/ui/fieldStyles';
import { AddButton, RemoveButton } from '@/shared/ui/ListControls';
import type { DraftForm } from './BookForm';
import { entryId, foldAway, numbered, type ReadEntry } from './entries';

type EarlierReadsProps = {
  form: DraftForm;
  entries: ReadEntry[];
  onChange: (update: (entries: ReadEntry[]) => ReadEntry[]) => void;
};

// The times the reader read the book before this one, the earliest first:
// each from the day they began to the day they finished, or put it down
// (either left empty when it's not remembered), added and taken away here
export function EarlierReads({ form, entries, onChange }: EarlierReadsProps) {
  const rows = numbered(entries);
  const live = rows.some((row) => row.place >= 0);
  const remove = (id: number) => {
    foldAway(onChange, id);
    form.clearErrorsUnder('copy.reads.');
  };

  return (
    <div>
      {live && <p className={`mb-4 ${labelClass}`}>Read before</p>}
      {rows.map(({ entry, place }, i) => {
        const edit = (change: Partial<ReadEntry>) => {
          onChange((list) =>
            list.map((x) => (x.id === entry.id ? { ...x, ...change } : x)),
          );
          form.clearErrorsUnder(`copy.reads.${place}.`);
        };
        return (
          <Collapse key={entry.id} open={!entry.leaving} appear>
            <div className='flex flex-col gap-4 pb-6'>
              <div className='flex items-center justify-between gap-3'>
                <span className='font-serif text-base text-ink'>
                  Time {i + 1}
                </span>
                <div className='flex items-center gap-2'>
                  <ChoiceToggle
                    on={entry.dnf}
                    onChange={(dnf) => edit({ dnf })}
                    icon={<BookX size={14} />}
                    label='Didn’t finish'
                  />
                  <RemoveButton
                    onClick={() => remove(entry.id)}
                    label='Remove this read'
                  />
                </div>
              </div>
              <div className='grid gap-x-6 gap-y-6 sm:grid-cols-2'>
                <DateField
                  past
                  label='Started'
                  value={entry.started}
                  onChange={(started) =>
                    // The finish cleared once the start's moved past it
                    edit({
                      started,
                      ...(started &&
                        entry.finished &&
                        entry.finished < started && { finished: '' }),
                    })
                  }
                />
                <DateField
                  past
                  label={endLabel(entry.dnf)}
                  earliest={entry.started}
                  value={entry.finished}
                  error={form.errors[`copy.reads.${place}.finished`]}
                  onChange={(finished) => edit({ finished })}
                />
              </div>
            </div>
          </Collapse>
        );
      })}
      <AddButton
        onClick={() =>
          onChange((list) => [
            ...list,
            { id: entryId(), started: '', finished: '', dnf: false },
          ])
        }
      >
        {live ? 'Another time before' : 'Read it before? Add that time'}
      </AddButton>
    </div>
  );
}
