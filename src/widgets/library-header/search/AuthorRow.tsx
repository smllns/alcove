import type { AuthorFound } from '@/entities/book/types';
import { counted } from '@/shared/lib/plural';
import { RoundPhoto } from '@/shared/ui/RoundPhoto';
import { NamedRow } from './ResultRows';

// A writer's photo from the catalogue, small and round; their initial in
// a ring while it loads, and in its place if there's none
function AuthorPhoto({ author }: { author: AuthorFound }) {
  return (
    <span className='relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-surface font-serif text-sm text-ink-soft'>
      {author.name.charAt(0)}
      <RoundPhoto
        url={`https://covers.openlibrary.org/a/olid/${author.key}-M.jpg?default=false`}
        lazy
        className='absolute inset-0 size-full'
      />
    </span>
  );
}

// A writer, leading on to their books
export function AuthorRow({
  author,
  order,
  onOpen,
}: {
  author: AuthorFound;
  order: number;
  onOpen: () => void;
}) {
  const years = [author.born, author.died].filter(Boolean).join(' – ');
  const facts = [
    years,
    author.topWork,
    author.workCount > 1 && counted(author.workCount, 'book'),
  ].filter(Boolean);
  return (
    <NamedRow
      mark={<AuthorPhoto author={author} />}
      name={author.name}
      detail={facts.join(' · ')}
      hint='Their books'
      order={order}
      onOpen={onOpen}
    />
  );
}
