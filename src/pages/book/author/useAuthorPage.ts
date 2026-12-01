import { useAuthorWorks, useWriterQuotes } from '@/entities/book/authorQueries';
import { withShared } from '@/entities/book/sharedWorks';
import { useMatchedWorks } from '@/entities/book/useMatchedWorks';
import { counted } from '@/shared/lib/plural';
import { settled } from '@/shared/lib/settled';
import { hasCyrillic } from '@/shared/lib/spelling';
import { keptNotes } from './keptNotes';
import { readerFigures } from './readerFigures';
import { useWriter } from './useWriter';
import { lifePins } from './writerBooks';

// A quote short enough to close the page on, if there's one
const SHORT = 200;

// All a writer's page shows of them, by `name`: who they are (useWriter),
// their words, their books matched up with the reader's, the one to read
// next, the pins along their life, the notes the reader kept, the reader
// and them in numbers, and whether anything is still on its way
export function useAuthorPage(name: string) {
  const writer = useWriter(name);
  const works = useAuthorWorks(writer.authorKey);
  // And those only alcove's other readers have
  const { shared } = writer;
  // Wikiquote has them by the name the catalogue does, in Latin letters
  const known = writer.author?.name;
  const quotes = useWriterQuotes(
    !writer.waiting && known && !hasCyrillic(known) ? known : undefined,
  );
  const found = quotes.data?.quotes ?? [];
  const quote = found.find((each) => each.length <= SHORT) ?? found[0];
  const source = quotes.data?.source;

  const {
    matched,
    works: theirWorks,
    copyOf,
    unread,
  } = useMatchedWorks(
    writer.theirs,
    withShared(
      works.data ?? [],
      shared.data ?? [],
      [name, writer.author?.name].filter((each): each is string =>
        Boolean(each),
      ),
    ),
    writer.known && !writer.keying && settled(works) && settled(shared),
    writer.author?.born,
    writer.author?.died,
  );
  const pins = lifePins(theirWorks, writer.theirs, copyOf);
  const notes = keptNotes(
    writer.theirs,
    found.filter((each) => each !== quote),
    source,
  );
  // Something about them still on its way: who they are, their books in
  // the catalogue and which are the reader's, their words
  const coming =
    writer.waiting ||
    !writer.known ||
    writer.keying ||
    (Boolean(writer.authorKey) && !matched) ||
    !settled(quotes);
  const figures = readerFigures(writer.theirs);
  const shelved =
    writer.known && figures.of > 0
      ? `${counted(figures.of, 'book')} on your shelves · ${figures.read} read`
      : undefined;

  return {
    writer,
    quote,
    source,
    // All their words in
    quoted: settled(quotes),
    unread,
    next: unread[0],
    pins,
    // Once every book of theirs to put on it is in, so none is added after
    lined: matched && pins.length > 1,
    notes,
    coming,
    figures,
    shelved,
  };
}
