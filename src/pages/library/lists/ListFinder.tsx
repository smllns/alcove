import { booksByWork } from '@/entities/book/booksByWork';
import { Plus } from 'lucide-react';
import { useCatalogueSearch } from '@/entities/book/catalogueQueries';
import { bookMatches } from '@/entities/book/matches';
import type { Book, CatalogueWork } from '@/entities/book/types';
import { OwnBookRow, SearchSection, WorkRow } from '@/widgets/library-header';
import { FinderField, useFinder } from '@/widgets/book-search';

// The most of the reader's own books found shown at once
const OWN = 5;

// A book to put in a list, looked for by its title or writer as the
// search over everything does, books only: among the reader's own, and in
// Open Library, each part saying so while it looks. Those in the list
// already aren't found; one from the catalogue the reader has a copy of
// is handed over as their copy (`onBook`), any other as the catalogue's
// (`onWork`). Under them, always, the way to type in one neither has
// (`onByHand`, with what was looked for).
export function ListFinder({
  shelf,
  inList,
  onBook,
  onWork,
  onByHand,
  focus,
  className,
}: {
  // Every book of the reader's
  shelf: Book[];
  // The books in the list now
  inList: Book[];
  onBook: (book: Book) => void;
  onWork: (work: CatalogueWork) => void;
  onByHand?: (title: string) => void;
  // The cursor in it as it opens
  focus?: boolean;
  className?: string;
}) {
  // Looked for once typing pauses; nothing at once when it's all cleared
  const finder = useFinder();
  const { text, query, pending } = finder;
  const catalogue = useCatalogueSearch(query);

  const ids = new Set(inList.map((book) => book.id));
  const listed = new Set(inList.map((book) => book.openLibrary?.work));
  const copies = booksByWork(shelf);
  const own = query
    ? shelf
        .filter((book) => !ids.has(book.id) && bookMatches(book, query))
        .slice(0, OWN)
    : [];
  const works = query
    ? (catalogue.data?.results ?? []).filter(
        (work) => !listed.has(work.workKey),
      )
    : [];
  const looking = Boolean(query) && (pending || catalogue.isFetching);

  const picked = (pick: () => void) => {
    finder.done();
    pick();
  };

  // What's found: the reader's own books, then the catalogue's
  return (
    <FinderField
      finder={finder}
      focus={focus}
      placeholder='Add a book: yours, or any'
      className={className}
    >
      <SearchSection
        title='In your library'
        loading={pending}
        waiting='Looking through your shelves…'
        count={own.length}
      >
        {own.map((book, i) => (
          <OwnBookRow
            key={book.id}
            book={book}
            order={i}
            action='Add'
            onOpen={() => picked(() => onBook(book))}
          />
        ))}
      </SearchSection>
      <SearchSection
        title='Open Library'
        loading={looking}
        waiting='Looking in Open Library…'
        count={works.length}
      >
        {works.map((work, i) => {
          const copy = copies.get(work.workKey);
          return (
            <WorkRow
              key={work.workKey}
              work={work}
              owned={Boolean(copy)}
              order={i}
              action='Add'
              onOpen={() => picked(() => (copy ? onBook(copy) : onWork(work)))}
            />
          );
        })}
      </SearchSection>
      {!looking && !own.length && !works.length && (
        <p className='animate-arrive px-3 py-6 text-center text-sm text-muted'>
          {catalogue.isError
            ? 'Open Library didn’t answer. Try again in a moment.'
            : 'Nothing found by that name.'}
        </p>
      )}
      {onByHand && (
        <button
          type='button'
          onClick={() => {
            const title = text.trim();
            picked(() => onByHand(title));
          }}
          className='mt-1 flex w-full cursor-pointer items-center gap-3 rounded-xl border-t border-line px-3 py-3 text-left text-sm text-ink-soft transition-colors duration-500 ease-soft hover:bg-ink/5 hover:text-ink'
        >
          <Plus size={15} className='shrink-0' />
          Can’t find it? Add a book by hand
        </button>
      )}
    </FinderField>
  );
}
