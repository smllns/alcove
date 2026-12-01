import { Check, Share2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useShare } from '@/shared/lib/useShare';
import { Button } from './Button';

// One page of alcove handed on, as anyone may open it, signed in or not (a
// book, a writer, a list): shared from a phone, copied elsewhere
// (useShare), "Copied" said in place of "Share" for a moment after. Both
// words take the same room, so the button never changes its width.
export function ShareButton({
  path,
  title,
  className,
}: {
  path: string;
  // What it's called where it's shared: "Middlemarch"
  title: string;
  className?: string;
}) {
  const { copied: just, share } = useShare();
  const copied = just === path;
  const said = (shown: boolean) =>
    cn(
      'col-start-1 row-start-1 flex items-center gap-(--gap) transition-opacity duration-500 ease-soft',
      shown ? 'opacity-100' : 'opacity-0',
    );
  return (
    <Button
      variant='pill'
      onClick={() => void share(path, title)}
      className={className}
    >
      <span className='grid'>
        <span className={said(!copied)} aria-hidden={copied}>
          <Share2 size={14} />
          Share
        </span>
        <span className={said(copied)} aria-hidden={!copied}>
          <Check size={14} />
          Copied
        </span>
      </span>
    </Button>
  );
}
