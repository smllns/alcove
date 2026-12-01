import { z } from 'zod';

// A picture shrunk in the browser, as a data URL
export const coverSchema = z.object({
  image: z
    .string()
    .regex(
      /^data:image\/(jpeg|png|webp);base64,/,
      'Upload a JPEG, PNG or WebP picture.',
    ),
});

// A link: to a picture to fetch, or to one of the reader's uploads
export const linkSchema = z.object({
  url: z.string().trim().min(1, 'Paste the link here.').max(2000),
});
