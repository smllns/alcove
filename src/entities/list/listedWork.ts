import type { BookList, ListedWork } from './types';

// The first book in the reader's lists that's the work `workKey` (and is
// `also`, where that's asked too), if any list keeps it
export const listedWork = (
  lists: BookList[] | undefined,
  workKey: string,
  also: (work: ListedWork) => boolean = () => true,
) =>
  lists
    ?.flatMap((list) => list.works ?? [])
    .find((work) => work.workKey === workKey && also(work));
