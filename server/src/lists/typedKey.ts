import { ObjectId } from 'mongodb';

// A book kept in a list as it came from another site, or typed in by hand,
// not being one the catalogue has: its own key, typed-…
const TYPED = 'typed-';
export const TYPED_KEY = /^typed-[0-9a-f]{24}$/;

// A key of that kind for a book just put in
export const newTypedKey = () => `${TYPED}${new ObjectId().toHexString()}`;
