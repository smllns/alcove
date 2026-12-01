import { useLayoutEffect, useState } from 'react';
import { useNavigationType } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { scrollPageTo } from '@/shared/lib/pageScroll';
import { PHONE, useMediaQuery } from '@/shared/lib/useMediaQuery';
import { useBottomEdge } from '@/shared/lib/useBottomEdge';
import { useBooks } from '@/entities/book/queries';
import { callName } from '@/entities/user/types';
import { useAuth } from '@/entities/user/useAuth';
import { Eyebrow, PageTitle } from '@/shared/ui/PageHeading';
import { BackToTop } from '@/shared/ui/BackToTop';
import { SiteFooter } from '@/shared/ui/SiteFooter';
import {
  LibraryHeader,
  LibraryNav,
  sections,
  type SectionKey,
} from '@/widgets/library-header';
import { EmptyShelf } from './EmptyShelf';
import { LibraryBooks } from './LibraryBooks';
import { ListsSection } from './lists/ListsSection';
import { ProfileSection } from './reader/ProfileSection';
import { PlacesSection } from './places/PlacesSection';
import { StatsSection } from './stats/StatsSection';
import { useShelf } from '@/entities/book/useShelf';
import { useBookView } from './views/views';
import { keptBy, needsEveryBook } from '@/widgets/book-order';
import { useShelfOrder } from '@/widgets/book-order';
import { ShelfToolbar } from './ShelfToolbar';
import { ViewStage } from './ViewStage';
import { useShelfSearch } from '@/features/open-book';
import { SectionError } from '@/shared/ui/FormError';
import { Loading } from '@/shared/ui/Loading';
import { pageWidthClass } from '@/shared/ui/surfaces';
import { usePageTitle } from '@/shared/lib/usePageTitle';

// The sections with a heading of their own (the rest are given one, unseen,
// named as their tab is)
const titled = new Set<SectionKey>(['stats', 'profile']);

// One page for every section, so the header and tabs stay put while the
// section underneath changes
export function LibraryPage({ section = 'all' }: { section?: SectionKey }) {
  const { user } = useAuth();
  const label = sections.find((each) => each.key === section)?.label;
  usePageTitle(label);
  const books = useBooks();
  const search = useShelfSearch();
  const phone = useMediaQuery(PHONE);
  const { view, arrived, leaving, left, choose, chooseKind } = useBookView();

  const shelfOrder = useShelfOrder(view === 'universe');
  // The sky shows every book, and any order but the newest first needs
  // them all, as do the places (to find the books not yet in one), the
  // lists and the stats. Only the shelves leave any out (the physical
  // books alone, if chosen); the other sections take every one.
  const shelf = useShelf(
    books,
    search.query,
    view === 'universe' ||
      needsEveryBook(shelfOrder.arrangement) ||
      section === 'places' ||
      section === 'lists' ||
      section === 'stats',
    section === 'all' ? keptBy(shelfOrder.arrangement.show) : undefined,
  );
  // Once there are books (any, whichever are shown), the shelves take the
  // page: tabs over the grid, and adding another lives up in the header.
  // Until then, a greeting and the empty shelf sit in the middle of the
  // screen.
  const shelved = Boolean(books.data?.pages[0]?.books.length);
  // The other sections always show the tabs, so there's a way back
  const tabbed = shelved || section !== 'all';
  // The sky fills the whole screen, with everything else floating over it
  const sky = shelved && section === 'all' && view === 'universe';
  // The books are fitted into the sky below the search and view choices
  const [toolbar, skyInset, toolbarShown] = useBottomEdge();
  // The top of another section (the places, a home or a room in them), for
  // the way back up to show once it's scrolled away
  const [sectionTop, setSectionTop] = useState<HTMLElement | null>(null);
  // Another section, chosen, starts at its top, already there as the page
  // turns to it; gone back to, it's where it was left (app/PageScroll)
  const arrival = useNavigationType();
  useLayoutEffect(() => {
    if (arrival !== 'POP') scrollPageTo(0);
  }, [section, arrival]);

  return (
    <main
      className={cn(
        'bg-paper flex flex-col overflow-x-clip text-ink',
        // The sky is a screen tall, and the page doesn't scroll past it
        sky ? 'h-dvh overflow-hidden' : 'min-h-screen',
      )}
    >
      <LibraryHeader
        adding={tabbed}
        // Over the sky (and over it still as it goes) and a room's lamp
        // light; staying put from one section to another
        // (transitions-in-place.css)
        className='library-header relative z-10'
      />

      <div
        className={cn(
          'flex flex-1 flex-col',
          pageWidthClass,
          // A little extra room below lifts the block to the optical centre
          tabbed ? 'pt-2 sm:pt-4' : 'justify-center pb-28',
          tabbed && !sky && 'pb-16',
          // Over the sky, only the controls themselves catch the pointer
          sky && 'pointer-events-none',
        )}
      >
        {books.isPending ? (
          <Loading />
        ) : books.isError ? (
          <SectionError
            message={`Your shelves didn’t load. ${books.error.message}`}
          />
        ) : tabbed ? (
          <>
            <LibraryNav current={section} />
            {section === 'all' ? (
              <>
                <ShelfToolbar
                  edge={toolbar}
                  search={search}
                  shelf={shelf}
                  // On a phone the keyboard hides most of the page, so a
                  // search lists what it finds under it rather than
                  // lighting up stars or narrowing the grid
                  listFinds={phone}
                  view={view}
                  onView={choose}
                  onViewKind={chooseKind}
                  order={shelfOrder}
                />
                <ViewStage
                  view={view}
                  leaving={leaving}
                  switched={arrived === 'switched'}
                  onLeft={left}
                >
                  {(shown) => (
                    <LibraryBooks
                      shelf={shelf}
                      search={search.query}
                      arrangement={shelfOrder.arrangement}
                      view={shown}
                      viewEased={arrived !== 'load'}
                      skyInset={skyInset}
                      findsListed={phone}
                    />
                  )}
                </ViewStage>
              </>
            ) : (
              <div className='mt-8 sm:mt-12 xl:mt-16'>
                <span ref={setSectionTop} aria-hidden className='block' />
                {/* Named for those who hear the page, as its tab names it;
                    the stats and the profile have headings of their own */}
                {!titled.has(section) && <h1 className='sr-only'>{label}</h1>}
                {section === 'places' ? (
                  <PlacesSection shelf={shelf} />
                ) : section === 'lists' ? (
                  <ListsSection shelf={shelf} />
                ) : section === 'stats' ? (
                  <StatsSection shelf={shelf} />
                ) : (
                  <ProfileSection />
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className='flex flex-col items-center text-center'>
              <Eyebrow rise={0}>Your library</Eyebrow>
              <PageTitle rise={80} className='mt-3 sm:mt-4'>
                Hello, {callName(user)}.
              </PageTitle>
            </div>
            <div className='mt-10 sm:mt-14'>
              <EmptyShelf />
            </div>
          </>
        )}
      </div>
      {/* The sky never scrolls; long shelves do. Up once the search and
          the view choices are gone. */}
      {tabbed && !sky && (
        <BackToTop after={section === 'all' ? toolbarShown : sectionTop} />
      )}
      {/* Every section but the shelves ends in alcove's line */}
      {tabbed && section !== 'all' && <SiteFooter />}
    </main>
  );
}
