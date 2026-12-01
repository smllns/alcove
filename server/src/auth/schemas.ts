import { z } from 'zod';

// Field rules, shared by sign-up and account settings

// What a username may be: 3 to 20 lowercase letters, figures or _
export const USERNAME = /^[a-z0-9_]{3,20}$/;

// Lowercase, and without the @ it's shown with, should it be typed too
export const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .transform((name) => name.replace(/^@/, ''))
  .pipe(
    z.string().regex(USERNAME, 'Use 3 to 20 letters, numbers or underscores.'),
  );

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('That doesn’t look like an email address.'));

export const newPasswordField = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(200, 'That’s a little too long.');

export const currentPasswordField = z.string().min(1, 'Enter your password.');

export const registerSchema = z.object({
  username: usernameField,
  email: emailField,
  password: newPasswordField,
});

export const loginSchema = z.object({
  email: emailField,
  password: currentPasswordField,
});

export const forgotSchema = z.object({ email: emailField });

export const resetSchema = z.object({
  token: z.string().min(20).max(200),
  password: newPasswordField,
});
