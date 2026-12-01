import type { CatalogueAuthor } from '@/entities/book/types';
import { Fold } from '@/shared/ui/Fold';
import { SourceCredit } from './SourceCredit';

// The first lines about a writer, folded after `lines` of them, in the
// language they're written in, and Wikipedia credited, where they're from
export function WriterBio({
  author,
  lines,
  className,
}: {
  author: CatalogueAuthor;
  lines: number;
  className: string;
}) {
  return (
    <>
      <div lang={author.bioLanguage}>
        <Fold lines={lines} className={className}>
          {author.bio}
        </Fold>
      </div>
      {author.wikipedia && (
        <SourceCredit
          source='Wikipedia'
          href={author.wikipedia}
          className='mt-2'
        />
      )}
    </>
  );
}
