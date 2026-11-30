import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { useSignedIn } from '@/shared/lib/session';
import { isPlainClick } from '@/shared/lib/plainClick';
import { useGoBack } from '@/shared/lib/useGoBack';
import { ButtonLink } from './ButtonLink';

// "← Back" pill at the top of a page; leaves with the curtain. One that
// `returns` goes back the way the reader came, to the page as they left
// it, rather than on to `to` afresh. A guest looking around has no library
// to go back to: for them it's the start page. `className` in place of the
// usual room below it.
export function BackLink({
  to,
  returns = false,
  className = 'mb-7 sm:mb-10',
}: {
  to: string;
  returns?: boolean;
  className?: string;
}) {
  const home = useSignedIn() ? to : paths.home;
  const goBack = useGoBack(home);
  return (
    <ButtonLink
      to={home}
      transition='back'
      variant='pill'
      back
      onClick={(e) => {
        if (!returns || !isPlainClick(e)) return;
        e.preventDefault();
        void goBack();
      }}
      className={cn('animate-rise', className)}
    >
      Back
    </ButtonLink>
  );
}
