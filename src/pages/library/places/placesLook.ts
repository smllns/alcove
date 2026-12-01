import { easeChange } from '@/shared/lib/easeChange';
import { useOwnChoice } from '@/shared/lib/useOwnChoice';

// The ways to look at the places: each home drawn as a house, or its rooms
// as plain cards
export type PlacesLook = 'house' | 'cards';

const KEY = 'alcove.places-view';

// The chosen one, remembered in this browser; another chosen comes in over
// the one before
export function usePlacesLook() {
  const [view, setView] = useOwnChoice<PlacesLook>(
    KEY,
    ['house', 'cards'],
    'house',
  );
  const choose = (next: PlacesLook) => {
    if (next !== view) easeChange(() => setView(next), 'swap');
  };
  return [view, choose] as const;
}
