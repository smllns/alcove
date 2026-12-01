import { useEffect, useEffectEvent, type RefObject } from 'react';

// While `on`, a press anywhere but on what `inside` holds (a field and
// what it opened, say) calls `onAway`: the way a menu or what a search
// found is let go by a tap somewhere else
export function useTapAway(
  on: boolean,
  inside: RefObject<HTMLElement | null>[],
  onAway: () => void,
) {
  // With the latest of each, without listening afresh as they change
  const pressed = useEffectEvent((target: Node) => {
    if (!inside.some((el) => el.current?.contains(target))) onAway();
  });
  useEffect(() => {
    if (!on) return;
    const down = (e: PointerEvent) => pressed(e.target as Node);
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, [on]);
}
