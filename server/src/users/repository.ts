import type { ObjectId } from 'mongodb';
import { USERNAME } from '../auth/schemas.js';
import { users, type UserDoc } from '../db.js';
import { containing, escapedForRegex } from '../lib/text.js';

// What any reader may see of another: how they're found and called, read
// off them so
const listed = {
  projection: { username: 1, name: 1, avatarUrl: 1 },
} as const;
export const asReader = (
  user: Pick<UserDoc, 'username' | 'name' | 'avatarUrl'>,
) => ({
  username: user.username!,
  name: user.name || null,
  avatarUrl: user.avatarUrl || null,
});

// As another reader sees them called: by their name, or their username
export const calledBy = (
  user: { name?: string | null; username?: string } | null | undefined,
) => user?.name || (user?.username ? `@${user.username}` : 'A reader');

// The reader whose username `raw` is (any case), or null when it can't be
// one or no one has it
export async function readerByUsername(raw: string) {
  const username = raw.toLowerCase();
  return USERNAME.test(username) ? users().findOne({ username }) : null;
}

// The readers of `ids` who have a username, in that order, as any reader
// may see them; and each one's own, by id, for what else is read of them
// (`also`, their privacy say)
export async function readersByIds(
  ids: ObjectId[],
  also: Partial<Record<keyof UserDoc, 1>> = {},
) {
  const found = await users()
    .find(
      { _id: { $in: ids }, username: { $type: 'string' } },
      { projection: { ...listed.projection, ...also } },
    )
    .toArray();
  const byId = new Map(found.map((user) => [user._id.toHexString(), user]));
  const readers = ids.flatMap((id) => {
    const user = byId.get(id.toHexString());
    return user ? [asReader(user)] : [];
  });
  return { readers, byId };
}

// A reader found, and whether it's the one searching
export type Reader = ReturnType<typeof asReader> & { you: boolean };

const MOST = 8;

// Readers whose username starts with `query`, found by its index; then, if
// there's room for more, those whose name has it in it. Only readers with a
// username, as that's how they're found.
export async function searchReaders(query: string, me: ObjectId) {
  const plain = query.replace(/^@/, '').trim();
  if (!plain) return [];
  const byHandle = await users()
    .find(
      { username: { $regex: `^${escapedForRegex(plain.toLowerCase())}` } },
      { ...listed, limit: MOST },
    )
    .toArray();
  const byName =
    byHandle.length < MOST
      ? await users()
          .find(
            {
              username: { $type: 'string' },
              name: containing(plain),
              _id: { $nin: byHandle.map((user) => user._id) },
            },
            { ...listed, limit: MOST - byHandle.length },
          )
          .toArray()
      : [];
  const found = [...byHandle, ...byName];
  return found.map((user): Reader => ({
    ...asReader(user),
    you: user._id.equals(me),
  }));
}
