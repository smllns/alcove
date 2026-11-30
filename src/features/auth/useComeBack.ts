import { useLocation } from 'react-router';

// What to hand signing up or in, to come back to this very page once
// they're in (useAuthForm reads it)
export function useComeBack() {
  const { pathname, search } = useLocation();
  return { from: pathname + search };
}
