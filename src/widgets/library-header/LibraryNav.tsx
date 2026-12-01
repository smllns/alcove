import { useEffect, useRef, useState } from 'react';
import { isPlainClick } from '@/shared/lib/plainClick';
import { cn } from '@/shared/lib/cn';
import { scrollToTop } from '@/shared/lib/motion';
import { sections, type SectionKey } from './sections';
import { floatingClass } from '@/shared/ui/surfaces';
import { TransitionLink } from '@/shared/ui/TransitionLink';
import { softClass } from '@/shared/ui/buttonStyles';
import { useTabPill } from './useTabPill';
import { callName } from '@/entities/user/types';
import { useAuth } from '@/entities/user/useAuth';
import { Avatar } from '@/shared/ui/Avatar';

// The sections that come in under a sheet, being slow to build
const curtained = (key: SectionKey) => key === 'all' || key === 'stats';

// The parts of the library: a small capsule floating over the shelves,
// which stays in view while the books scroll by underneath. Switching
// sections turns the page under the tabs, the section chosen rising over
// the one left (the 'onward' transition); to the shelves or the stats,
// heavier to build, a sheet drops over the page under the tabs instead,
// lifting off the section once it's built and loaded ('section'). The open
// one's shading glides over to the tab chosen as the page moves. Scrolls
// sideways on a phone, where the tabs don't all fit. On a wide screen it
// sits in the header row, between the logo and the buttons. On a page
// within the library (a book's), no tab is `current`, and each leads back
// out to its section the way the reader goes back. Last, set apart by a
// thin line, the reader's own circle, leading to their profile.
export function LibraryNav({ current }: { current?: SectionKey }) {
  const { user } = useAuth();
  const list = useRef<HTMLUListElement>(null);
  // The tab just chosen, its section still on its way: the shading goes
  // there at once
  const [aim, setAim] = useState<SectionKey | null>(null);
  if (aim && aim === current) setAim(null);
  const pill = useTabPill(list, aim ?? current);

  // Keep the open section in view on a narrow screen
  useEffect(() => {
    const ul = list.current;
    const tab = ul?.querySelector<HTMLElement>('[aria-current=page]');
    if (!ul || !tab) return;
    ul.scrollTo({
      left: tab.offsetLeft - (ul.clientWidth - tab.offsetWidth) / 2,
      behavior: 'smooth',
    });
  }, [current]);

  // A guest looking around has no library of their own to go through
  if (!user) return null;
  return (
    <nav
      aria-label='Library'
      // Where there's room (xl), it's pulled up into the header row, level
      // with the logo: the header is 112px tall and the content starts 16px
      // under it, so 100px up puts the 56px capsule on the header's middle.
      // It sticks at that same height once the page scrolls.
      className='library-nav pointer-events-none sticky top-3 z-20 -mx-3 flex justify-center sm:top-5 sm:mx-0 xl:top-7 xl:-mt-25'
    >
      <ul
        ref={list}
        className={cn(
          'pointer-events-auto relative flex max-w-full animate-rise overflow-x-auto rounded-full p-1 scrollbar-none sm:gap-1 sm:p-1.5',
          floatingClass,
        )}
      >
        {pill.at && (
          <span
            aria-hidden
            // Gliding on through the page turning under it, not settled at
            // once like what comes in with the section (settleEntrances);
            // the tabs changing colour along with it, the same
            data-moves-along
            className={cn(
              'absolute left-0 top-0 rounded-full bg-ink/7',
              pill.glides &&
                'transition-[translate,width] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]',
            )}
            style={pill.at}
          />
        )}
        {sections.map((section) => {
          const on = section.key === current;
          const lit = section.key === pill.lit;
          const me = section.key === 'profile';
          return (
            <li
              key={section.key}
              className={cn(
                'shrink-0',
                me &&
                  'ml-1 flex items-center border-l border-line/70 pl-1 sm:ml-0.5 sm:pl-1.5',
              )}
            >
              <TransitionLink
                to={section.path}
                transition={
                  !current
                    ? 'return'
                    : curtained(section.key)
                      ? 'section'
                      : 'onward'
                }
                aria-current={on ? 'page' : undefined}
                aria-label={me ? section.label : undefined}
                data-section={section.key}
                data-moves-along
                // The section already open: back to its top instead
                onClick={(e) => {
                  if (!on) {
                    if (current && curtained(section.key) && isPlainClick(e))
                      setAim(section.key);
                    return;
                  }
                  e.preventDefault();
                  scrollToTop();
                }}
                className={cn(
                  'relative flex',
                  me
                    ? 'p-1'
                    : 'whitespace-nowrap px-2.5 py-2 font-serif text-[0.9375rem] tracking-[-0.01em] sm:px-5 sm:text-[1.0625rem]',
                  // The open one's shading is the pill under them all
                  lit
                    ? 'cursor-pointer rounded-full text-ink transition-colors duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]'
                    : softClass(false),
                )}
              >
                {me ? (
                  <Avatar name={callName(user)} url={user.avatarUrl} />
                ) : (
                  section.label
                )}
              </TransitionLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
