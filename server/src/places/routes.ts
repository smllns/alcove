import { Router } from 'express';
import { currentUserId } from '../auth/middleware.js';
import { parseBody } from '../lib/validation.js';
import { countByPlace, getPlaces, savePlaces } from './repository.js';
import { placesSchema } from './schemas.js';

// The reader's homes, rooms, bookcases and shelves. Mounted behind
// requireUser.
export const placesRouter = Router();

placesRouter.get('/', async (req, res) => {
  const [homes, counts] = await Promise.all([
    getPlaces(currentUserId(req)),
    countByPlace(currentUserId(req)),
  ]);
  res.json({ homes, counts });
});

// Replaces the whole tree; small enough that this is simpler than editing
// it piece by piece
placesRouter.put('/', async (req, res) => {
  const { homes, created } = await savePlaces(
    currentUserId(req),
    parseBody(placesSchema, req.body),
  );
  res.json({ homes, counts: await countByPlace(currentUserId(req)), created });
});
