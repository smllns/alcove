import { Collapse } from '@/shared/ui/Collapse';
import { AddButton, RemoveButton } from '@/shared/ui/ListControls';
import { TextField } from '@/shared/ui/TextField';
import type { DraftForm } from './draft';
import { entryList, type LinkEntry } from './entries';

type LinkEntriesProps = {
  form: DraftForm;
  entries: LinkEntry[];
  onChange: (update: (entries: LinkEntry[]) => LinkEntry[]) => void;
};

// Links to go with the book, each a name and an address. TextEntries'
// sibling for pairs instead of passages.
export function LinkEntries({ form, entries, onChange }: LinkEntriesProps) {
  const list = entryList(form, 'links', entries, onChange);

  return (
    <div>
      {list.rows.map(({ entry, place }, i) => {
        const edit = (field: 'label' | 'url', value: string) => {
          list.edit(entry.id, { [field]: value });
          form.clearError(`copy.links.${place}.${field}`);
        };
        return (
          <Collapse key={entry.id} open={!entry.leaving} appear>
            <div className='grid gap-4 pb-6 sm:grid-cols-[2fr_3fr] sm:gap-6'>
              <TextField
                label={`Link ${i + 1}`}
                placeholder='Spotify playlist'
                value={entry.label}
                error={form.errors[`copy.links.${place}.label`]}
                onChange={(e) => edit('label', e.target.value)}
              />
              <TextField
                type='url'
                label='Address'
                placeholder='https://'
                value={entry.url}
                error={form.errors[`copy.links.${place}.url`]}
                onChange={(e) => edit('url', e.target.value)}
                trailing={
                  <RemoveButton
                    onClick={() => list.remove(entry.id)}
                    label='Remove link'
                  />
                }
              />
            </div>
          </Collapse>
        );
      })}
      <AddButton onClick={() => list.add({ label: '', url: '' })}>
        {list.live
          ? 'Another link'
          : 'Add a link: Goodreads, a playlist, a review'}
      </AddButton>
    </div>
  );
}
