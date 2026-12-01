import { shareLink } from './share';
import { useBriefly } from './useBriefly';

// How long "Copied" stays said, once a link's been copied
const COPIED_MS = 1800;

// Handing on a page of alcove (shareLink), called by what it is with
// alcove's name after it ("Middlemarch on alcove"); and which address was
// just copied, for a moment, to say so beside it. What became of it, for
// a menu to close once it's done.
export function useShare() {
  const [copied, setCopied] = useBriefly<string>(COPIED_MS);
  const share = async (path: string, title: string) => {
    const done = await shareLink(path, `${title} on alcove`);
    if (done === 'copied') setCopied(path);
    return done;
  };
  return { copied, share };
}
