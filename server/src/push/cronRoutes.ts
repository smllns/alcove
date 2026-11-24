import { Router } from 'express';
import { config } from '../config.js';
import { HttpError } from '../lib/errors.js';
import { remindOfLoans } from './loans.js';

// What runs on a schedule: Vercel's cron (vercel.json) asks once a day,
// with the secret it's given (CRON_SECRET) as its bearer token. Without a
// secret set, there's nothing here.
export const cronRouter = Router();

cronRouter.use((req, _res, next) => {
  const secret = config.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`)
    throw new HttpError(404, 'not_found', 'Not found.');
  next();
});

cronRouter.get('/loans', async (_req, res) => {
  res.json({ reminded: await remindOfLoans() });
});
