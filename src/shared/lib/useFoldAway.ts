import { useState } from 'react';
import { afterCollapse } from './collapseTiming';

// One thing folding away (its Collapse closing on `leaving`), and only once
// it has, `then` done with it: taken off a list, say
export function useFoldAway<T>() {
  const [leaving, setLeaving] = useState<T | null>(null);
  const foldAway = (item: T, then: () => void) => {
    setLeaving(item);
    afterCollapse(() => {
      then();
      setLeaving(null);
    });
  };
  return [leaving, foldAway] as const;
}
