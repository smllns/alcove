import { Check, Library, Share2, UserRound } from 'lucide-react';
import type { ReaderPage } from '@/entities/reader/types';
import { callName } from '@/entities/user/types';
import { paths } from '@/shared/config/paths';
import { useShare } from '@/shared/lib/useShare';
import { Button } from '@/shared/ui/Button';
import { MenuPopover } from '@/shared/ui/MenuPopover';
import { usePopoverMenu } from '@/shared/lib/usePopoverMenu';
import { menuItemClass } from '@/shared/ui/selectOptions';
import { cn } from '@/shared/lib/cn';

// A reader's page handed on, as anyone may open it, signed in or not: the
// page itself, or all their books (where those are shown), shared from a
// phone, copied elsewhere (useShare), each saying so once it's copied
export function ShareMenu({
  page,
  className,
}: {
  page: ReaderPage;
  className?: string;
}) {
  const menu = usePopoverMenu();
  const { copied, share: shareIt } = useShare();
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
  // Shared from a phone, the menu's done with; copied, it stays to say so
  const share = async (path: string, label: string) => {
    if ((await shareIt(path, label)) !== 'copied') menu.setOpen(false);
  };

  return (
    <>
      <Button {...menu.triggerProps} variant='pill' className={className}>
        <Share2 size={14} />
        Share
      </Button>
      <MenuPopover menu={menu} width={220}>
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
      </MenuPopover>
    </>
  );
}
