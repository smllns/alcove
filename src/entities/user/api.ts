import { ApiError, request, requestField } from '@/shared/api/http';
import type { Privacy, Reader, User } from './types';

// The user an answer gives back
const userFrom = (path: string, method: string, body: unknown) =>
  requestField<User>(path, 'user', { method, body });

export type LoginInput = { email: string; password: string };
export type RegisterInput = LoginInput & { username: string };

// The signed-in user, or null for a guest
export async function fetchCurrentUser() {
  try {
    return await requestField<User>('/auth/me', 'user');
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}

export const login = (input: LoginInput) =>
  userFrom('/auth/login', 'POST', input);

export const register = (input: RegisterInput) =>
  userFrom('/auth/register', 'POST', input);

export const logout = () => request<void>('/auth/logout', { method: 'POST' });

// A link to set a new password mailed (if the email has an account), and
// a new password set from it: signed in with it
export const forgotPassword = (email: string) =>
  request<void>('/auth/forgot', { method: 'POST', body: { email } });

export const resetPassword = (token: string, password: string) =>
  userFrom('/auth/reset', 'POST', { token, password });

// Account settings. Each returns the updated user where there is one.

export const updateName = (name: string) =>
  userFrom('/account/name', 'PATCH', { name });

// Their favourite books, by id, first to last (up to four of their own)
export const updateFavourites = (books: string[]) =>
  userFrom('/account/favourites', 'PATCH', { books });

// How many books the reader means to read in `year`, or (null) no goal
export const updateGoal = (year: number, books: number | null) =>
  userFrom('/account/goal', 'PATCH', { year, books });

export const updateAbout = (about: string) =>
  userFrom('/account/about', 'PATCH', { about });

// Their photo, uploaded first, or none
export const updateAvatar = (url: string | null) =>
  userFrom('/account/avatar', 'PATCH', { url });

export const updatePrivacy = (change: Partial<Privacy>) =>
  userFrom('/account/privacy', 'PATCH', change);

export const updateUsername = (username: string) =>
  userFrom('/account/username', 'PATCH', { username });

export const updateEmail = (input: { email: string; password: string }) =>
  userFrom('/account/email', 'PATCH', input);

// Also signs every other device out
export const updatePassword = (input: {
  currentPassword: string;
  newPassword: string;
}) => request<void>('/account/password', { method: 'PATCH', body: input });

export const deleteAccount = (password: string) =>
  request<void>('/account', { method: 'DELETE', body: { password } });

// Readers by @username or name
export const searchReaders = (query: string) =>
  requestField<Reader[]>(
    `/users/search?q=${encodeURIComponent(query)}`,
    'readers',
  );
