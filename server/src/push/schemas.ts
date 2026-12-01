import { z } from 'zod';

// Where a device's push service takes messages for it
const endpoint = z.url().startsWith('https://').max(1000);

// A device taking notifications: where, and the keys to seal them with
export const deviceSchema = z.object({
  endpoint,
  keys: z.object({
    p256dh: z.string().min(1).max(200),
    auth: z.string().min(1).max(100),
  }),
});

// A device no longer taking them
export const goneDeviceSchema = z.object({ endpoint });
