import { useRef, type ComponentProps, type RefObject } from 'react';
import type { Book } from '@/entities/book/types';
import { cn } from '@/shared/lib/cn';
import {
  ArrangingContext,
  useArranging,
  useBookMoves,
} from '@/features/move-books';
import { useFoundBook } from '../room/useFoundBook';
import { ArrangeBar } from './ArrangeBar';

// Books to pick out and move elsewhere together, as a room's are or those
// in no place yet: the section they're in (`ref`, if its own is wanted
// outside), its books going and coming as they move (useBookMoves), one
// looked for (`found`) picked out once it's `ready`, and the bar floating
// over them while they're arranged (ArrangeBar), room left under them for
// it. Its Arrange button (ArrangeButton) goes wherever `children` put it.
export function ArrangedSection({
  ref,
  books,
  found,
  ready,
  className,
  children,
  ...rest
}: Omit<ComponentProps<'section'>, 'ref'> & {
  ref?: RefObject<HTMLElement | null>;
  // Every book in it, the picked ones among them
  books: Book[];
  found?: string;
  ready: boolean;
}) {
  const own = useRef<HTMLElement>(null);
  const frame = ref ?? own;
  const arranging = useArranging();
  const motion = useBookMoves(frame, books.map((book) => book.id).join());
  useFoundBook(frame, found, ready);
  return (
    <ArrangingContext value={arranging}>
      <section
        ref={frame}
        {...rest}
        className={cn(
          className,
          // Coming and going softly, so the page shortening as it goes never
          // pulls it up in a jump
          'transition-[padding] duration-500 ease-soft',
          arranging.on && 'pb-24',
        )}
      >
        {children}
        <ArrangeBar arranging={arranging} books={books} motion={motion} />
      </section>
    </ArrangingContext>
  );
}
