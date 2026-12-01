// What a work's key says of where the work is from

// Whether a work is one the catalogue has a page for: not another reader's
// own book (book-…) nor one kept only by its title (typed-…)
export const inCatalogue = (workKey: string) => /^OL\d+W$/.test(workKey);

// Whether a work is one kept in lists as it came from another site or
// typed in by hand (typed-…), not the catalogue's
export const isTyped = (workKey: string) => workKey.startsWith('typed-');

// Whether it's another reader's own book the catalogue doesn't know
// (book-…), as alcove has it from their shelves; and that book's id
const READERS = 'book-';
export const isReadersOwn = (workKey: string) => workKey.startsWith(READERS);
// The id of that reader's book, from its work key
export const readersOwnId = (workKey: string) => workKey.slice(READERS.length);
