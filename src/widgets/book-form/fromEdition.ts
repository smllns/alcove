import type { OurEdition } from '@/entities/book/ourEdition';
import { catalogueCover, withEdition } from './catalogue';
import { emptyFields, fieldText as text, type DraftExtras } from './draft';

// A starting draft from a printing alcove knows (and Open Library doesn't):
// all that's printed in it filled in, its cover if it has one, the rest
// the reader's to give, as with a book added by hand
export function draftFromOurs(edition: OurEdition) {
  const fields = withEdition(
    {
      ...emptyFields,
      title: edition.title,
      subtitle: text(edition.subtitle),
      authors: edition.authors.join(', '),
      firstPublishedYear: text(edition.firstPublishedYear),
    },
    edition,
  );
  const extras: DraftExtras = { cover: catalogueCover(edition.coverUrl) };
  return { fields, extras };
}
