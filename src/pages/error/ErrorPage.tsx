import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { paths } from '@/shared/config/paths';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { MessagePage } from '@/shared/ui/MessagePage';
import { SiteHeader } from '@/shared/ui/SiteHeader';

// What's shown when something on a page breaks, in place of a blank
// screen: said kindly, with a way to try again and a way back to the
// books. What broke goes to the console, for whoever looks.
export function ErrorPage() {
  const error = useRouteError();
  usePageTitle('Something went wrong');
  useEffect(() => console.error(error), [error]);
  return (
    <MessagePage
      header={<SiteHeader home={paths.library} />}
      eyebrow='Something went wrong'
      title='A page came loose from its binding.'
      className='mt-10 flex flex-wrap justify-center gap-3'
    >
      <Button onClick={() => window.location.reload()}>Try again</Button>
      <ButtonLink to={paths.library} variant='pill'>
        Back to your books
      </ButtonLink>
    </MessagePage>
  );
}
