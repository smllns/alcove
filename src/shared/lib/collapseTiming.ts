// How long Collapse (shared/ui) takes to open and close, for anyone waiting
// on it to finish
export const COLLAPSE_MS = 700;

// Runs `then` once a Collapse has finished closing
export const afterCollapse = (then: () => void) =>
  window.setTimeout(then, COLLAPSE_MS);
