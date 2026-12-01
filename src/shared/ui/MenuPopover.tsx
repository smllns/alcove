import type { ReactNode } from 'react';
import { Popover } from './Popover';
import type { usePopoverMenu } from '@/shared/lib/usePopoverMenu';

// The menu itself, a column of choices (`children`, each in an li) in a
// Popover by the button it opened from (usePopoverMenu)
export function MenuPopover({
  menu,
  width,
  children,
}: {
  menu: ReturnType<typeof usePopoverMenu>;
  width: number;
  children: ReactNode;
}) {
  return (
    <Popover {...menu.popoverProps} width={width}>
      <ul role='menu' className='flex flex-col p-1'>
        {children}
      </ul>
    </Popover>
  );
}
