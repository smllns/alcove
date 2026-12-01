import { useState } from 'react';
import type { Book, CatalogueWork } from '@/entities/book/types';
import { RemoveBookDialog } from '@/features/remove-book';
import { useGoBack } from '@/shared/lib/useGoBack';
import { useInView } from '@/shared/lib/useInView';
import { BackToTop } from '@/shared/ui/BackToTop';
import { Collapse } from '@/shared/ui/Collapse';
import { Rise } from '@/shared/ui/PageHeading';
import { AboutBook } from './AboutBook';
import { AboutWork } from './AboutWork';
import { BookHeading } from './BookHeading';
import { BookLinks } from './BookLinks';
import { BookLists } from './BookLists';
import { CoverShowcase } from './CoverShowcase';
import { BookPassages } from './BookPassages';
import { EditionFacts } from './EditionFacts';
import { PassageQuotes } from './PassageQuotes';
import { QuoteSuggestions } from './QuoteSuggestions';
import { SameAuthor } from './SameAuthor';
import { ReadersReviews } from './ReadersReviews';
import { ReadNext } from './ReadNext';
import { TypedAbout } from './TypedAbout';
import { BookSpread } from './BookSpread';
import { CoverCaption } from './CoverCaption';
import { OwnBookActions } from './OwnBookActions';
import { ReadingProgress } from './ReadingProgress';
import { WorkActions } from './WorkActions';
import { YourCopy } from './YourCopy';
import { inCatalogue } from '@/shared/lib/workKeys';
import { paths } from '@/shared/config/paths';

// One book laid out: on a wide screen the cover stays beside everything
// else as it scrolls by, and once the title has gone up out of sight, the
// title comes with it, under the cover. One on the reader's shelves
// (`editPath`, its page for changing it) shows all they've made of it, and
// ways to change it; one that isn't (`work`, from the catalogue) shows only
// what the catalogue knows, and a way to add it; one typed into the lists
// by hand, all the reader said of it, and a way to change that.
export function BookView({
  book,
  ...on
}: { book: Book } & ({ editPath: string } | { work: CatalogueWork })) {
  const owned = 'editPath' in on;
  // Known to the catalogue (all but one kept only as it came from another
  // site): what the catalogue says of it, and what's like it
  const catalogued = owned || inCatalogue(on.work.workKey);
  const [removing, setRemoving] = useState(false);
  // A first review being written, from the button beside the cover
  const [reviewing, setReviewing] = useState(false);
  const toLibrary = useGoBack(paths.library);
  const [title, titleInView] = useInView<HTMLDivElement>('0px', true);
  // The cover and what's under it, which a phone has at the top of the
  // page: gone up out of sight, there's a way back up
  const [top, setTop] = useState<HTMLDivElement | null>(null);

  return (
    <BookSpread
      columns='lg:grid-cols-[minmax(0,14rem)_1fr] xl:grid-cols-[minmax(0,16rem)_1fr]'
      asideRef={setTop}
      // Over the sheet beside it (under it, on a phone), for a menu opened
      // from its buttons to show whole (AddToList)
      asideClass='relative z-10 flex flex-col items-center gap-6 lg:items-stretch'
      // The column's own gap keeps Back clear of the cover
      backClass=''
      aside={
        <>
          <CoverShowcase
            book={book}
            owned={owned}
            className='w-44 animate-rise sm:w-52 lg:w-full'
          />
          <div className='-mb-6 hidden lg:block'>
            <Collapse open={!titleInView}>
              <CoverCaption book={book} />
            </Collapse>
          </div>
          <Rise
            delay={120}
            className='flex flex-wrap items-center justify-center gap-2.5 lg:justify-start'
          >
            {owned ? (
              <OwnBookActions
                book={book}
                editPath={on.editPath}
                reviewed={Boolean(book.copy?.review) || reviewing}
                onReview={() => setReviewing(true)}
                onRemove={() => setRemoving(true)}
              />
            ) : (
              <WorkActions book={book} work={on.work} catalogued={catalogued} />
            )}
          </Rise>
        </>
      }
      after={
        <>
          {/* Only where the page is a long column; a wide screen keeps the
              cover in view beside it */}
          <BackToTop after={top} className='lg:hidden' />

          {owned && (
            <RemoveBookDialog
              book={book}
              open={removing}
              onClose={() => setRemoving(false)}
              onRemoved={() => void toLibrary()}
            />
          )}
        </>
      }
    >
      {/* On a sheet of its own, over the cover's light */}
      <BookHeading book={book} ref={title} />
      <Rise delay={240} className='flex flex-col gap-10'>
        {owned && <ReadingProgress book={book} />}
        {owned ? (
          <AboutBook book={book} />
        ) : catalogued ? (
          <AboutWork book={book} />
        ) : on.work.details ? (
          <TypedAbout book={book} />
        ) : (
          <p className='max-w-xl text-sm leading-relaxed text-muted'>
            Open Library doesn’t know this book, so it’s here as it came, by its
            title and author{book.isbn && <>, ISBN {book.isbn}</>}. Add it to
            your library to find its edition.
          </p>
        )}
        {owned && (
          <>
            <BookPassages
              book={book}
              reviewing={reviewing}
              onReviewStarted={() => setReviewing(false)}
            />
            <YourCopy book={book} />
            <EditionFacts book={book} />
            {/* The lines kept and the links; then the lists it's in,
                the writer's other books and what to read next */}
            <PassageQuotes book={book} />
            <BookLinks book={book} />
          </>
        )}
        {/* What other readers wrote of it */}
        <ReadersReviews book={book} />
        {catalogued && (
          <>
            <BookLists book={book} />
            <SameAuthor book={book} />
            <ReadNext book={book} />
          </>
        )}
        {/* Last, more lines to keep, for a copy to keep them in */}
        {owned && <QuoteSuggestions book={book} />}
      </Rise>
    </BookSpread>
  );
}
