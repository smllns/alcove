import type { ReactNode, Ref } from 'react';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { BackLink } from '@/shared/ui/BackLink';
import { sheetClass } from '@/shared/ui/surfaces';

// A page laid out as a book's: on a wide screen a narrow column beside
// everything else, staying in view as it scrolls by, with the way back
// above it, and the rest on a sheet of its own. `columns` sets how wide
// the narrow one is on each screen; `after` is what goes after the sheet,
// outside both.
export function BookSpread({
  columns,
  aside,
  asideRef,
  asideClass,
  backClass,
  after,
  children,
}: {
  columns: string;
  aside: ReactNode;
  asideRef?: Ref<HTMLDivElement>;
  asideClass?: string;
  // In place of Back's usual room below it
  backClass?: string;
  after?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className={cn('grid gap-10 lg:gap-14 xl:gap-20', columns)}>
      {/* Stays in view as the page scrolls: under the tabs, or, on a wide
          screen where the tabs sit in the header row clear of it, up level
          with them */}
      <div
        ref={asideRef}
        className={cn(asideClass, 'lg:sticky lg:top-28 lg:self-start xl:top-7')}
      >
        {/* Above the rest on a wide screen, level with the top of the
            sheet beside it (BookFrame has it above everything otherwise) */}
        <div className='hidden lg:block'>
          <BackLink to={paths.library} returns className={backClass} />
        </div>
        {aside}
      </div>
      <div
        className={cn(
          'relative -mx-2 flex min-w-0 flex-col gap-10 p-5 sm:mx-0 sm:p-10',
          sheetClass,
        )}
      >
        {children}
      </div>
      {after}
    </article>
  );
}
