import { readingStates } from '@/entities/book/reading';
import { marked, startedOn } from '@/entities/book/readingMarks';
import { endLabel, isOver, OPEN_END_HINT } from '@/entities/book/reads';
import type { Book } from '@/entities/book/types';
import { Choices } from '@/shared/ui/Choices';
import { Collapse } from '@/shared/ui/Collapse';
import { DateField } from '@/shared/ui/DateField';
import { FormError } from '@/shared/ui/FormError';
import { PageField } from './PageField';
import { ReadBefore } from './ReadBefore';
import { ReadVerdict } from './ReadVerdict';
import { useReadingMarks } from './useReadingMarks';

// Where the reader is with a book, changed in a tap: read, being read or
// not yet, begun today and finished today unless they say otherwise
// (marked); while it's being read, the page they're on, and once it's
// read, or put down, what they made of it (ReadVerdict). Each change
// is kept as it's made.
export function ReadingMarks({ book }: { book: Book }) {
  const { copy, change, error } = useReadingMarks(book);
  const { reading } = copy;
  const ended = isOver(reading);
  const begun = ended || reading === 'reading';

  return (
    <div className='flex flex-col px-6 pb-8 pt-5'>
      <Choices
        label='Have you read it?'
        options={readingStates}
        value={reading ?? ''}
        onChange={(next) => next && change(marked(copy, next))}
      />
      <ReadBefore reads={copy.reads} />
      <Collapse open={begun}>
        <div className='pt-6'>
          <DateField
            inline
            past
            label='Started'
            value={copy.started ?? ''}
            onChange={(day) => change(startedOn(copy, day))}
          />
          <Collapse open={ended}>
            <DateField
              inline
              past
              className='pt-6'
              label={endLabel(reading === 'dnf')}
              earliest={copy.started}
              hint={
                copy.started && reading === 'read' ? OPEN_END_HINT : undefined
              }
              value={copy.finished ?? ''}
              onChange={(day) => change({ finished: day || undefined })}
            />
          </Collapse>
        </div>
      </Collapse>
      <Collapse open={ended}>
        <ReadVerdict copy={copy} change={change} />
      </Collapse>
      <Collapse open={reading === 'reading'}>
        <PageField
          page={copy.progress}
          pages={book.pages}
          onChange={(progress) => change({ progress })}
          className='pt-6'
        />
      </Collapse>
      <FormError message={error} small className='mt-4' />
    </div>
  );
}
