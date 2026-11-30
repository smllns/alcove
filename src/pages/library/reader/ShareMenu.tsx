import { useRef, useState } from 'react';
import { Check, Library, Share2, UserRound } from 'lucide-react';
import type { ReaderPage } from '@/entities/reader/types';
import { callName } from '@/entities/user/types';
import { paths } from '@/shared/config/paths';
import { shareLink } from '@/shared/lib/share';
import { Button } from '@/shared/ui/Button';
import { Popover } from '@/shared/ui/Popover';
import { menuItemClass } from '@/shared/ui/selectOptions';
import { cn } from '@/shared/lib/cn';

// How long "Copied" stays said
const SAID_MS = 1800;

// A reader's page handed on, as anyone may open it, signed in or not: the
// page itself, or all their books (where those are shown), shared from a
// phone, copied elsewhere (shareLink), each saying so once it's copied
export function ShareMenu({
  page,
  className,
}: {
  page: ReaderPage;
  className?: string;
}) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const name = callName(page);
  const whose = page.you ? 'Your' : `${name}’s`;
  const links = [
    {
      path: paths.reader(page.username),
      label: `${whose} page`,
      icon: UserRound,
    },
    ...(page.shows.books
      ? [
          {
            path: paths.readerBooks(page.username),
            label: `${whose} books`,
            icon: Library,
          },
        ]
      : []),
  ];
  const share = async (path: string, label: string) => {
    const done = await shareLink(path, `${label} on alcove`);
    if (done !== 'copied') return setOpen(false);
    setCopied(path);
    window.setTimeout(() => setCopied(null), SAID_MS);
  };

  return (
    <>
      <Button
        ref={anchor}
        variant='pill'
        aria-haspopup='menu'
        aria-expanded={open}
        onClick={() => setOpen((was) => !was)}
        className={className}
      >
        <Share2 size={14} />
        Share
      </Button>
      <Popover
        open={open}
        anchor={anchor}
        onClose={() => setOpen(false)}
        width={220}
      >
        <ul role='menu' className='flex flex-col p-1'>
          {links.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <button
                type='button'
                role='menuitem'
                onClick={() => void share(path, label)}
                className={cn(menuItemClass, 'text-ink')}
              >
                <Icon size={14} className='shrink-0 text-muted' />
                <span className='flex-1'>{label}</span>
                {copied === path && (
                  <span className='flex items-center gap-1 text-xs text-muted'>
                    <Check size={12} />
                    Copied
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </>
  );
}
