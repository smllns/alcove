import { useState } from 'react';
import { useParams } from 'react-router';
import { paths } from '@/shared/config/paths';
import { BackToTop } from '@/shared/ui/BackToTop';
import { Collapse } from '@/shared/ui/Collapse';
import { Spinner } from '@/shared/ui/Spinner';
import { Arriving } from '../Arriving';
import { BookFrame } from '../BookFrame';
import { BookSpread } from '../BookSpread';
import { AuthorBio } from './AuthorBio';
import { AuthorBooks } from './AuthorBooks';
import { AuthorHeading } from './AuthorHeading';
import { AuthorQuote } from './AuthorQuote';
import { LifeAndWorks } from './LifeAndWorks';
import { AuthorNext } from './AuthorNext';
import { AuthorNotes } from './AuthorNotes';
import { useAuthorPage } from './useAuthorPage';
import { YouAndThem } from './YouAndThem';
import { usePageTitle } from '@/shared/lib/usePageTitle';

// A writer's page, opened from their name, laid out as a book's is: who
// they were beside everything else, staying in view on a wide screen as
// it scrolls by; and on a sheet of its own, the first lines about them,
// the reader and them in numbers, their books on the reader's shelves, the
// one to read next and the rest not yet, what the reader kept from them,
// all of their books along their life, and words of their own. What
// comes from elsewhere opens out as it comes.
export function AuthorPage() {
  const { name = '' } = useParams();
  const {
    writer,
    quote,
    source,
    quoted,
    unread,
    next,
    pins,
    lined,
    notes,
    coming,
    figures,
    shelved,
  } = useAuthorPage(name);
  usePageTitle(writer.author?.name ?? name);
  // The top of the page (not who they are, which stays in view beside it
  // on a wide screen): gone up out of sight, there's a way back up
  const [top, setTop] = useState<HTMLSpanElement | null>(null);

  return (
    <BookFrame back={paths.library} wide backBeside footed>
      <span ref={setTop} aria-hidden className='block h-px' />
      <BookSpread
        columns='lg:grid-cols-[minmax(0,15rem)_1fr] xl:grid-cols-[minmax(0,17rem)_1fr]'
        aside={
          <AuthorHeading
            name={name}
            author={writer.author}
            waiting={writer.waiting}
            shelved={shelved}
          />
        }
      >
        <Arriving ready={Boolean(writer.author?.bio)}>
          {writer.author && <AuthorBio author={writer.author} />}
        </Arriving>
        <Arriving ready={writer.known && writer.theirs.length > 0}>
          <YouAndThem figures={figures} />
        </Arriving>
        <AuthorBooks theirs={writer.theirs} known={writer.known} more={unread}>
          <Arriving ready={Boolean(next)}>
            {next && <AuthorNext work={next} />}
          </Arriving>
        </AuthorBooks>
        <Arriving ready={writer.known && quoted && notes.length > 0}>
          <AuthorNotes notes={notes} source={source} />
        </Arriving>
        <Arriving ready={lined}>
          <LifeAndWorks
            pins={pins}
            born={writer.author?.born}
            died={writer.author?.died}
          />
        </Arriving>
        <Arriving ready={Boolean(quote && source)}>
          {quote && source && <AuthorQuote quote={quote} source={source} />}
        </Arriving>
        {/* While more is still to come, a spinner under what's come, the
            parts opening out over it; all in, it folds away. Its own gap
            brought along, as Arriving's is, so none's left after it. */}
        <div className='-mt-10' role='status' aria-busy={coming}>
          <Collapse open={coming}>
            <div className='grid place-items-center pb-4 pt-16 text-2xl text-muted'>
              <Spinner />
            </div>
          </Collapse>
        </div>
      </BookSpread>
      <BackToTop after={top} />
    </BookFrame>
  );
}
