import type { CatalogueAuthor } from '@/entities/book/types';
import { TitledSection } from '@/shared/ui/TitledSection';
import { WriterBio } from '../WriterBio';

// The first lines about a writer, at the top of their page under a
// heading as every part of it has, folded after a few, and where they're
// from
export function AuthorBio({ author }: { author: CatalogueAuthor }) {
  return (
    <TitledSection title='About'>
      <div className='max-w-2xl'>
        <WriterBio
          author={author}
          lines={5}
          className='whitespace-pre-line font-serif text-base leading-relaxed text-ink-soft'
        />
      </div>
    </TitledSection>
  );
}
