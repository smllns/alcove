import { useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Book } from '@/entities/book/types';
import { IconButton } from '@/shared/ui/IconButton';
import { Modal } from '@/shared/ui/Modal';
import { solidRaisedClass } from '@/shared/ui/surfaces';
import { MarkingContext } from './markingContext';
import { ReadingMarks } from './ReadingMarks';

// Where the reader is with a book (ReadingMarks), opened from any book on
// the shelves (MarkReading) without going to its page: in a sheet come up
// from the bottom on a phone, a card in the middle of the screen
// elsewhere. Each time it opens, it starts from the book as it is then.
export function MarkingHost({ children }: { children: ReactNode }) {
  const [book, setBook] = useState<Book | null>(null);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const openFor = (next: Book) => {
    setBook(next);
    setOpened((n) => n + 1);
    setOpen(true);
  };

  return (
    <MarkingContext value={openFor}>
      {children}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        focus={heading}
        motion='sheet'
        className={`fixed inset-x-0 bottom-0 max-h-[calc(100dvh-2.5rem)] overflow-y-auto overscroll-contain rounded-t-[22px] sm:relative sm:inset-auto sm:m-auto sm:max-h-[min(44rem,90dvh)] sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-2xl ${solidRaisedClass}`}
      >
        {book && (
          <>
            <div
              data-grab
              className='flex touch-none items-start justify-between gap-4 border-b border-line/70 pb-3 pl-6 pr-4 pt-7 sm:touch-auto sm:pt-4'
            >
              <div className='min-w-0'>
                <h2
                  ref={heading}
                  tabIndex={-1}
                  className='font-serif text-xl leading-snug tracking-[-0.01em] outline-none'
                >
                  {book.title}
                </h2>
                <p className='truncate text-[0.8125rem] text-muted'>
                  {book.authors.join(', ')}
                </p>
              </div>
              <IconButton aria-label='Close' onClick={() => setOpen(false)}>
                <X size={16} />
              </IconButton>
            </div>
            <ReadingMarks key={opened} book={book} />
          </>
        )}
      </Modal>
    </MarkingContext>
  );
}
