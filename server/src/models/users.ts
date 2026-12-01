import type { ObjectId } from 'mongodb';

// A reader: how they sign in, what they're called, and what they've said
// of themselves and of who may see what of theirs
export type UserDoc = {
  _id: ObjectId;
  email: string;
  // What they'd like to be called, if they've said (it's optional)
  name?: string;
  // What others find them by and see them as (@name), always lowercase.
  // Asked for on signing up; readers from before then choose one in
  // settings.
  username?: string;
  // A line or two about themselves, on their page
  about?: string;
  // Their own photo, uploaded (uploads/storage.ts); taken away, it's
  // stored empty
  avatarUrl?: string;
  // When they last looked at their feed, for what's new since
  feedSeenAt?: Date;
  // Who may open their page, and see each part of it (users/privacy.ts);
  // what's not said, as usual
  privacy?: Partial<PrivacyNode>;
  // Up to four of their own books they'd most have others see, first to
  // last, at the top of their page
  favourites?: ObjectId[];
  // How many books they mean to read each year, by the year ("2026")
  goals?: Record<string, number>;
  passwordHash: string;
  createdAt: Date;
  // When their uploads were last swept for ones no book uses
  coversSweptAt?: Date;
};

// Who may see what of a reader (users/privacy.ts)
export type Audience = 'everyone' | 'followers' | 'me';
export type PrivacyNode = {
  page: 'open' | 'ask';
  books: Audience;
  reading: Audience;
  stars: Audience;
  year: Audience;
  quotes: Audience;
};
