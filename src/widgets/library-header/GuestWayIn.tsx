import { useComeBack } from '@/features/auth';
import { paths } from '@/shared/config/paths';
import { ThemeToggle } from '@/shared/theme';
import { ButtonLink } from '@/shared/ui/ButtonLink';

// The way in, for a guest looking around, back to the page they were on
// once they're in: logging in, or signing up, the one most will want
export function GuestWayIn() {
  const back = useComeBack();
  return (
    <>
      <ThemeToggle />
      <ButtonLink
        to={paths.login}
        state={back}
        variant='pill'
        className='max-sm:hidden'
      >
        Log in
      </ButtonLink>
      <ButtonLink to={paths.register} state={back}>
        Sign up
      </ButtonLink>
    </>
  );
}
