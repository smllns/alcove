import type { ListOpenState } from '@/entities/list/types';
import { useTransitionNavigate } from '@/shared/lib/useTransitionNavigate';
import { Collapse } from '@/shared/ui/Collapse';
import { ListsFound, useListsFound } from '@/widgets/library-header';
import { FinderField, useFinder } from '@/widgets/book-search';

// The most of each kind shown before "See all"
const FEW = 4;

// A list looked for by its name, by the lists: the reader's own, other
// readers' public ones, and Open Library's, as the search over everything
// finds them (ListsFound)
export function ListsFinder({ className }: { className?: string }) {
  const finder = useFinder();
  const { query } = finder;
  const navigate = useTransitionNavigate();
  const found = useListsFound(query, finder.pending);

  const go = (to: string, state?: ListOpenState) => {
    finder.done();
    void navigate(to, 'forward', { state });
  };

  return (
    <FinderField
      finder={finder}
      placeholder='Find a list'
      className={className}
    >
      <ListsFound found={found} few={FEW} onOpen={go} />
      {/* Opening as the sections fold away, so it all moves as one */}
      <Collapse open={!found.looking && !found.some && Boolean(query)}>
        <p className='px-3 py-6 text-center text-sm text-muted'>
          No lists by that name.
        </p>
      </Collapse>
    </FinderField>
  );
}
