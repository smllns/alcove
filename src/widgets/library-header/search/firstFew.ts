// The first `few` of `items` (all of them when no number is given), with
// a way to the rest (`toRest`) when there are more
export const firstFew = <T>(
  items: T[],
  few: number | undefined,
  toRest: () => void,
) => ({
  items: few === undefined ? items : items.slice(0, few),
  more: few !== undefined && items.length > few ? toRest : undefined,
});
