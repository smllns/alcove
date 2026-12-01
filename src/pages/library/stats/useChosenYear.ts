import { useState } from 'react';

// The year a chapter shows, out of `years` (the latest first): the latest
// until another's chosen, and the way to choose it (YearSwitch's onChange)
export function useChosenYear(years: number[]) {
  const [chosen, setChosen] = useState<number>();
  return [chosen ?? years[0], setChosen] as const;
}
