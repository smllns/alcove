// Open Library serves each cover in three sizes; ask for the one we need
export type CoverSize = 'S' | 'M' | 'L';

export const sizedCover = (url: string, size: CoverSize) =>
  url.includes('covers.openlibrary.org')
    ? url.replace(/-[SML]\.jpg$/, `-${size}.jpg`)
    : url;

// Pictures already loaded once on this visit: shown again at once, without
// fading in a second time (from one view of the library to another, or
// from the shelves to a book's page, its light and all)
const seen = new Set<string>();
export const coverSeen = (src: string) => seen.has(src);
export const markCoverSeen = (src: string) => void seen.add(src);

// The shadow under a cover shown large, as if held up off the page
export const liftedCover =
  'shadow-[0_30px_50px_-24px_rgb(var(--shade)/calc(0.55*var(--shade-k))),0_3px_8px_rgb(var(--shade)/calc(0.15*var(--shade-k)))]';

// The shadow under a cover in a row or grid of them, and its rise as the
// book it opens is pointed at (inside a `group`)
export const risingCover =
  'shadow-[0_10px_18px_-10px_rgb(var(--shade)/calc(0.5*var(--shade-k)))] transition-transform duration-500 ease-soft group-hover:-translate-y-1';
