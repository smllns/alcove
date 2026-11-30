import { HOVER } from './useMediaQuery';

// A link to this site handed on: on a phone (or anything that can't
// hover), through its own way of sharing; elsewhere, or where that's not
// to be had, copied to paste. What became of it: shared, copied, or
// neither (the sheet closed, or the clipboard closed to the page).
export async function shareLink(
  path: string,
  title: string,
): Promise<'shared' | 'copied' | 'failed'> {
  const url = new URL(path, window.location.origin).href;
  if (navigator.share && !matchMedia(HOVER).matches) {
    try {
      await navigator.share({ url, title });
      return 'shared';
    } catch {
      return 'failed';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
