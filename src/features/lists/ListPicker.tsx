import { useListChoice } from './useListChoice';
import { FormError } from '@/shared/ui/FormError';
import { AddOwnPill } from '@/shared/ui/AddOwnPill';
import { TogglePills } from '@/shared/ui/TogglePills';

// The reader's lists as pills to toggle the book in and out of, and a new
// one made on the spot, the book put in it at once
export function ListPicker({
  value,
  onChange,
}: {
  // The ids of the lists the book is in
  value: string[];
  onChange: (lists: string[]) => void;
}) {
  const { lists, chosen, toggle, addNew, failed } = useListChoice(
    value,
    onChange,
  );

  return (
    // A fieldset grows to its widest pill unless told otherwise
    <TogglePills
      className='min-w-0'
      legend='Lists'
      // A long name is cut short rather than reach past the screen
      pills={lists.map((list) => ({
        key: list.id,
        label: <span className='block truncate'>{list.name}</span>,
        on: chosen.has(list.id),
        title: list.name,
      }))}
      onToggle={toggle}
      pillClassName='max-w-full py-1.5'
      last={
        <AddOwnPill
          onAdd={(typed) => void addNew(typed).catch(() => {})}
          placeholder='Its name, then Enter'
          label='A new list'
          maxLength={60}
          className='w-48'
        >
          {lists.length ? 'New list' : 'Start a list'}
        </AddOwnPill>
      }
    >
      <FormError message={failed} small className='mt-2' />
    </TogglePills>
  );
}
