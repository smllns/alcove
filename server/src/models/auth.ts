import type { ObjectId } from 'mongodb';

// A reader signed in on one device
export type SessionDoc = {
  // SHA-256 of the token in the cookie; the raw token is never stored
  _id: string;
  userId: ObjectId;
  createdAt: Date;
  expiresAt: Date;
};

// A link to set a new password, sent to a reader who forgot theirs: good
// once, for an hour
export type PasswordResetDoc = {
  // SHA-256 of the token in the link; the raw token is never stored
  _id: string;
  userId: ObjectId;
  expiresAt: Date;
};
