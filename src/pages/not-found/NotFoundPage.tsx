import { useAuth } from '@/entities/user/useAuth';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { MessagePage } from '@/shared/ui/MessagePage';
import { ThemeToggle } from '@/shared/theme';
import { SiteHeader } from '@/shared/ui/SiteHeader';
import { paths } from '@/shared/config/paths';
import { usePageTitle } from '@/shared/lib/usePageTitle';

export function NotFoundPage() {
  // Signed in, the way back is to the library rather than the start page
  const { user } = useAuth();
  usePageTitle('Not found');
  const home = user ? paths.library : paths.home;
  return (
    <MessagePage
      header={<SiteHeader home={home}>{!user && <ThemeToggle />}</SiteHeader>}
      eyebrow='404'
      title='This page is out on loan.'
      className='mt-10'
    >
      <ButtonLink to={home} arrow>
        {user ? 'Back to your books' : 'Back to the start'}
      </ButtonLink>
    </MessagePage>
  );
}
