import { Router } from 'express';
import { currentUser } from '../auth/middleware.js';
import { config } from '../config.js';
import { pushSubscriptions } from '../db.js';
import { parseBody } from '../lib/validation.js';
import { deviceSchema, goneDeviceSchema } from './schemas.js';
import { pushOn } from './send.js';

// A reader's devices taking notifications or no longer: the key a device
// asks its push service to take alcove's messages by, and each device
// told of or let go. Mounted behind requireUser.
export const pushRouter = Router();

// None when notifications are off here
pushRouter.get('/key', (_req, res) => {
  res.json({ key: pushOn ? config.VAPID_PUBLIC_KEY : null });
});

// A device taking notifications, as the reader signed in on it now
pushRouter.post('/devices', async (req, res) => {
  const { endpoint, keys } = parseBody(deviceSchema, req.body);
  await pushSubscriptions().updateOne(
    { endpoint },
    {
      $set: { userId: currentUser(req)._id, keys },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
  res.status(204).end();
});

pushRouter.delete('/devices', async (req, res) => {
  const { endpoint: gone } = parseBody(goneDeviceSchema, req.body);
  await pushSubscriptions().deleteOne({
    endpoint: gone,
    userId: currentUser(req)._id,
  });
  res.status(204).end();
});
