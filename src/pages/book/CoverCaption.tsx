import type { Book } from '@/entities/book/types';
import { halves } from '@/shared/lib/halves';
import { RatingFigure } from '@/shared/ui/Rating';
import { Stars } from '@/shared/ui/Stars';

// The book's title, its writers and the reader's stars, under the cover
// once the title itself has gone up out of sight
export function CoverCaption({ book }: { book: Book }) {
  const rating = book.copy?.rating;
  return (
    <div className='pb-6'>
      <p className='font-serif text-2xl leading-tight tracking-[-0.01em] text-balance'>
        {book.title}
      </p>
      <p className='mt-1.5 text-sm text-ink-soft'>{book.authors.join(', ')}</p>
      {rating ? (
        <span
          role='img'
          aria-label={`${halves(rating)} out of 5 stars`}
          className='-ml-0.5 mt-3 flex items-center gap-2'
        >
          <Stars value={rating} size={18} />
          <RatingFigure>{halves(rating)}</RatingFigure>
        </span>
      ) : null}
    </div>
  );
}
