import { z } from 'zod';

// A setting that may be absent; `KEY=` with nothing after it counts as absent
const optional = z.preprocess(
  (value) => value || undefined,
  z.string().optional(),
);

// Everything the server reads from the environment, checked once at startup
const schema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  MONGODB_URI: z
    .string({
      error:
        'MONGODB_URI is missing. Copy server/.env.example to server/.env and fill it in.',
    })
    .startsWith(
      'mongodb',
      'MONGODB_URI should start with mongodb:// or mongodb+srv://',
    ),
  MONGODB_DB: z.string().min(1).default('alcove'),
  // Vercel Blob, for cover photos people upload: the store id (set by Vercel
  // when a store is connected), or a read-write token. Without either,
  // uploads are off and everything else still works.
  BLOB_STORE_ID: optional,
  BLOB_READ_WRITE_TOKEN: optional,
  // An email (or phone) Open Library can reach us at. Sent with every
  // request, it lets us make 3 a second instead of 1.
  OPENLIBRARY_CONTACT: optional,
  // Who writes alcove's own news (everyone sees it in their feed): their
  // emails, comma between
  ADMIN_EMAILS: optional,
  // Notifications on readers' phones and computers (Web Push): the pair of
  // keys messages are signed with (npx web-push generate-vapid-keys), and
  // who push services can reach about them (mailto: or https:, else the
  // first of ADMIN_EMAILS). Without the keys, notifications are off.
  VAPID_PUBLIC_KEY: optional,
  VAPID_PRIVATE_KEY: optional,
  VAPID_SUBJECT: optional,
  // The secret Vercel's cron jobs come with (reminders of loans, once a
  // day); without it, they're turned away
  CRON_SECRET: optional,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('\nServer configuration is invalid:');
  for (const issue of parsed.error.issues)
    console.error(`  • ${issue.message}`);
  console.error('');
  process.exit(1);
}

export const config = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  admins: new Set(
    (parsed.data.ADMIN_EMAILS ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  ),
};
