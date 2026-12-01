import { MongoClient, type Db } from 'mongodb';
import { config } from './config.js';
import { ensureIndexes } from './indexes.js';
import type { BookDoc } from './models/books.js';
import type { CatalogueEditionDoc } from './models/catalogue.js';
import type { FollowDoc } from './models/follows.js';
import type { ReviewLikeDoc } from './models/likes.js';
import type { ActivityDoc } from './models/activity.js';
import type { NewsDoc } from './models/news.js';
import type { ListsDoc } from './models/lists.js';
import type { PlacesDoc } from './models/places.js';
import type { PushSubscriptionDoc } from './models/push.js';
import type { UserDoc } from './models/users.js';
import type { PasswordResetDoc, SessionDoc } from './models/auth.js';
import type { LookupCacheDoc, WriterNameDoc } from './models/lookup.js';

// The documents kept, each area's in a file of its own
export * from './models/books.js';
export * from './models/catalogue.js';
export * from './models/follows.js';
export * from './models/likes.js';
export * from './models/activity.js';
export * from './models/news.js';
export * from './models/lists.js';
export * from './models/places.js';
export * from './models/push.js';
export * from './models/users.js';
export * from './models/auth.js';
export * from './models/lookup.js';

const client = new MongoClient(config.MONGODB_URI, {
  serverSelectionTimeoutMS: 10_000,
  // An optional field left empty is simply absent, not stored as null
  ignoreUndefined: true,
});

let db: Db | null = null;

export async function connectDb() {
  await client.connect();
  db = client.db(config.MONGODB_DB);
  await ensureIndexes(db);
  return db;
}

export const disconnectDb = () => client.close();

function database() {
  if (!db) throw new Error('Database used before connectDb()');
  return db;
}

export const users = () => database().collection<UserDoc>('users');
export const sessions = () => database().collection<SessionDoc>('sessions');
export const passwordResets = () =>
  database().collection<PasswordResetDoc>('passwordResets');
export const books = () => database().collection<BookDoc>('books');
export const places = () => database().collection<PlacesDoc>('places');
export const lists = () => database().collection<ListsDoc>('lists');
export const follows = () => database().collection<FollowDoc>('follows');
export const reviewLikes = () =>
  database().collection<ReviewLikeDoc>('reviewLikes');
export const activity = () => database().collection<ActivityDoc>('activity');
export const news = () => database().collection<NewsDoc>('news');
export const pushSubscriptions = () =>
  database().collection<PushSubscriptionDoc>('pushSubscriptions');
// What's been done once to what's kept (migrations.ts), by its id
export const meta = () =>
  database().collection<{ _id: string; at: Date }>('meta');
// The names writers go by (lookup/writerNames.ts)
export const writerNames = () =>
  database().collection<WriterNameDoc>('writerNames');
export const editions = () =>
  database().collection<CatalogueEditionDoc>('editions');
export const lookupCache = () =>
  database().collection<LookupCacheDoc>('lookupCache');

export async function pingDb() {
  await database().command({ ping: 1 });
}
