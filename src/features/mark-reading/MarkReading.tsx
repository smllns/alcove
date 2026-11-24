import { BookOpen } from 'lucide-react';
import type { Book } from '@/entities/book/types';
import { HoverAction } from '@/shared/ui/HoverAction';
import { useOpenMarking } from './markingContext';

// A small round button on a book on the shelves (shown as HoverAction
// shows it) opening where the reader is with it (MarkingHost); nothing
// where there's no sheet to open
export function MarkReading({
  book,
  className,
}: {
  book: Book;
  className?: string;
}) {
  const open = useOpenMarking();
  if (!open) return null;
  return (
    <HoverAction
      label='Reading'
      ariaLabel={`Where you are with “${book.title}”`}
      icon={<BookOpen size={15} />}
      onClick={() => open(book)}
      className={className}
    />
  );
}
