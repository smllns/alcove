import type { DraftFields } from './draft';

// Sets the language, and the original along with it while the two were the
// same (or the original was never set): most books are read in the
// language they were written in, and a translation is the reader's to point
// out by changing the original
export function withLanguage(
  fields: DraftFields,
  language: string,
): DraftFields {
  const follows =
    !fields.originalLanguage || fields.originalLanguage === fields.language;
  return {
    ...fields,
    language,
    ...(follows && { originalLanguage: language }),
  };
}

// Read in another language than it was written in, so it has a translator
// and perhaps a different title
export const isTranslation = (fields: DraftFields) =>
  Boolean(
    fields.language &&
    fields.originalLanguage &&
    fields.language !== fields.originalLanguage,
  );
