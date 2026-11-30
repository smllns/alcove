import { createHash, randomBytes } from 'node:crypto';
import type { ObjectId } from 'mongodb';
import { passwordResets, users } from '../db.js';
import { HttpError } from '../lib/errors.js';
import { hashPassword } from '../lib/password.js';
import { sendMail } from '../mail/send.js';
import { escapedForHtml } from '../lib/text.js';

// A new password for a reader who forgot theirs: a link mailed to them,
// good once and for an hour, its token kept only as a hash (as sessions'
// are)

const RESET_MS = 60 * 60 * 1000;

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

// The link mailed, if there's a reader with that email; nothing said
// either way, so no one can find out whose email has an account here.
// `site`: where the link leads, the site's own address
export async function mailResetLink(email: string, site: string) {
  const user = await users().findOne({ email });
  if (!user) return;
  const token = randomBytes(32).toString('base64url');
  // Only the latest link works
  await passwordResets().deleteMany({ userId: user._id });
  await passwordResets().insertOne({
    _id: hashToken(token),
    userId: user._id,
    expiresAt: new Date(Date.now() + RESET_MS),
  });
  const link = `${site}/reset?token=${token}`;
  await sendMail({
    to: email,
    subject: 'A new password for alcove',
    text: `Someone (we hope you) asked for a new password for your alcove library.\n\nSet one here, within the hour:\n${link}\n\nIf it wasn't you, there's nothing to do: your password stays as it is.`,
    html: `<p>Someone (we hope you) asked for a new password for your alcove library.</p><p><a href="${escapedForHtml(link)}">Set a new password</a> within the hour.</p><p>If it wasn’t you, there’s nothing to do: your password stays as it is.</p>`,
  });
}

// The reader whose link it is, their password set to `password`, the link
// spent; a link unknown, spent or out of its hour turned away
export async function resetPassword(
  token: string,
  password: string,
): Promise<ObjectId> {
  const reset = await passwordResets().findOneAndDelete({
    _id: hashToken(token),
  });
  if (!reset || reset.expiresAt.getTime() <= Date.now())
    throw new HttpError(
      400,
      'reset_expired',
      'That link has expired or been used. Ask for a new one.',
    );
  await users().updateOne(
    { _id: reset.userId },
    { $set: { passwordHash: await hashPassword(password) } },
  );
  return reset.userId;
}
