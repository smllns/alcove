import { useEffect, useRef, useState } from 'react';
import { NotebookPen } from 'lucide-react';
import type { CopyDetails } from '@/entities/book/types';
import { Button } from '@/shared/ui/Button';
import { Collapse } from '@/shared/ui/Collapse';
import { StarRating } from '@/shared/ui/StarRating';
import { TextArea } from '@/shared/ui/TextArea';

// What the reader made of a book they've just marked read (or put down
// unfinished: that's worth saying too), asked right
// there: its stars, kept as they're given, and a review, written out on a
// page that opens under them (one written already, open to change), kept
// as the reader leaves it
export function ReadVerdict({
  copy,
  change,
}: {
  copy: Partial<CopyDetails>;
  change: (next: Partial<CopyDetails>) => void;
}) {
  const [writing, setWriting] = useState(Boolean(copy.review));
  const [text, setText] = useState(copy.review ?? '');
  const keep = () => {
    const review = text.trim() || undefined;
    if (review !== copy.review) change({ review });
  };
  // Kept too as the sheet's closed with the page still being written on
  const latest = useRef(keep);
  useEffect(() => {
    latest.current = keep;
  });
  useEffect(() => () => latest.current(), []);
  // Asked for, the page takes the cursor as soon as it's in reach (it's
  // out of reach while folded away)
  const page = useRef<HTMLTextAreaElement>(null);
  const asked = useRef(false);
  useEffect(() => {
    if (writing && asked.current) page.current?.focus({ preventScroll: true });
  }, [writing]);

  return (
    <div className='flex flex-col items-start gap-5 pt-6'>
      <StarRating
        label='Your rating'
        value={copy.rating ?? 0}
        onChange={(rating) => change({ rating: rating || undefined })}
      />
      {!writing && (
        <Button
          variant='pill'
          onClick={() => {
            asked.current = true;
            setWriting(true);
          }}
        >
          <NotebookPen size={14} />
          Write a review
        </Button>
      )}
      <div className='w-full'>
        <Collapse open={writing}>
          <TextArea
            label='Your review'
            value={text}
            ref={page}
            placeholder='What did you make of it?'
            onChange={(e) => setText(e.target.value)}
            onBlur={keep}
          />
        </Collapse>
      </div>
    </div>
  );
}
