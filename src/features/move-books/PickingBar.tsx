import type { ReactNode } from 'react';
import { useBriefly } from '@/shared/lib/useBriefly';
import { BarPill, FloatingBar, PickedTally } from '@/shared/ui/FloatingBar';
import type { Arranging } from './arranging';

// How long the word of what was done stays, with its undo
const TOLD = 6000;

// Floating at the foot of the screen while books are being picked (in a
// room, a list): how many are picked (`count`) and what to do with them
// (`action`); once done, word of it (`said`) for a while, and a way to put
// it back (`onUndo`). Shown while picking is `on`, and while it tells.
// `action` and `children` (anything more in the bar, after its Done) are
// given `tell`, to say what was done.
export function PickingBar<T>({
  picking,
  on,
  count,
  said,
  onUndo,
  action,
  children,
}: {
  picking: Arranging;
  on: boolean;
  count: number;
  said: (told: T) => ReactNode;
  onUndo: (told: T) => void;
  action: (tell: (told: T) => void) => ReactNode;
  children?: (tell: (told: T) => void) => ReactNode;
}) {
  const [told, setTold] = useBriefly<T>(TOLD);

  // Picking more books ends the word about the last ones, undo and all,
  // the bar now for those
  if (told && count) setTold(null);

  return (
    <FloatingBar shown={on || Boolean(told)}>
      {told ? (
        <>
          {said(told)}
          <BarPill
            onClick={() => {
              onUndo(told);
              setTold(null);
            }}
          >
            Undo
          </BarPill>
        </>
      ) : (
        <>
          <PickedTally count={count} onClear={picking.clear} />
          {action(setTold)}
        </>
      )}
      {/* Done picking, from here as from the button over the books, the
            bar going with it, whatever it was saying */}
      <BarPill
        onClick={() => {
          picking.turn(false);
          setTold(null);
        }}
      >
        Done
      </BarPill>
      {children?.(setTold)}
    </FloatingBar>
  );
}
