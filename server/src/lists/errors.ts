import { HttpError } from '../lib/errors.js';

// What the lists' routes answer when a list can't be had or changed so

const TAKEN = 'You have a list by that name.';
// Another of the reader's lists already has that name
export const nameTaken = () =>
  new HttpError(409, 'list_name_taken', TAKEN, { name: TAKEN });

// Want to read stays as it is: emptied, never renamed or removed
export const keptList = () =>
  new HttpError(
    400,
    'list_kept',
    'Want to read stays. Take books out of it instead.',
  );

// The list holds as many books as one list may
export const listFull = () =>
  new HttpError(
    409,
    'list_full',
    'That’s a lot of books for one list. Take some out first.',
  );

// No list by that id, or not one the reader may see
export const noSuchList = () =>
  new HttpError(404, 'list_not_found', 'That list isn’t there any more.');
