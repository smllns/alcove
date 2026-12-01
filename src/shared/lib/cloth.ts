// Warm, muted cloth colours for books without a picture, picked by title so a
// book always gets the same one; each dark enough for the light title and
// author on it to read (4.5:1)
const cloths = [
  '#7b4837',
  '#5a6870',
  '#6f5947',
  '#79644f',
  '#4f5b4a',
  '#7a5a6b',
  '#3f4a5c',
  '#826237',
];

// The cloth colour for a book with this title
export function clothFor(title: string) {
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return cloths[Math.abs(hash) % cloths.length];
}
