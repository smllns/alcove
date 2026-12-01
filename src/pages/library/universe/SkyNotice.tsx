import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { floatingClass } from '@/shared/ui/surfaces';

// A word over the sky, under the tabs and the search (`insetTop`): that a
// search found nothing, say
export function SkyNotice({
  children,
  insetTop,
}: {
  children: ReactNode;
  insetTop: number;
}) {
  return (
    <div
      className='pointer-events-none absolute inset-x-0 z-2 flex justify-center px-6'
      style={{ top: insetTop + 24 }}
    >
      <div
        className={cn(
          'animate-rise rounded-full px-5 py-2.5 text-sm text-ink-soft',
          floatingClass,
        )}
      >
        {children}
      </div>
    </div>
  );
}
