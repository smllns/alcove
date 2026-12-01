import { z } from 'zod';

// A piece of news as it's written: its headline, a few words, and a way on
export const newsSchema = z.object({
  title: z.string().trim().min(1, 'Give it a headline.').max(120),
  body: z.string().trim().min(1, 'Say a few words.').max(1000),
  // A way on: a page of the app (/library/places) or the web
  link: z
    .object({
      label: z.string().trim().min(1, 'Name the way on.').max(40),
      to: z
        .string()
        .trim()
        .regex(/^(\/|https:\/\/)/, 'A page of alcove (/…) or a web address.')
        .max(500),
    })
    .optional(),
});
