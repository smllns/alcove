import { HttpError } from '../lib/errors.js';
import { cached } from './cache.js';
import { worksByKeys } from './worksByKeys.js';

// A work in short, as a search shows it (title, writers, cover, first year),
// asked for by its key: for a book's page opened straight from its address,
// with nothing handed over from the page before
async function workSummary(workKey: string) {
  const [work] = await worksByKeys([workKey]);
  if (!work) throw new HttpError(404, 'not_found', 'No such book.');
  return work;
}

// The same, kept for a week, for the book's page and its link's card
export const cachedWorkSummary = (workKey: string) =>
  cached(`worksummary5:${workKey}`, 7, () => workSummary(workKey));
