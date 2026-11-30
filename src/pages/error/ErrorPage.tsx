import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { paths } from '@/shared/config/paths';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Eyebrow, PageTitle } from '@/shared/ui/PageHeading';
import { SiteHeader } from '@/shared/ui/SiteHeader';

// What's shown when something on a page breaks, in place of a blank
// screen: said kindly, with a way to try again and a way back to the
// books. What broke goes to the console, for whoever looks.
export function ErrorPage() {
  const error = useRouteError();
  usePageTitle('Something went wrong');
  useEffect(() => console.error(error), [error]);
  return (
    <main className='bg-paper flex min-h-screen flex-col text-ink'>
      <SiteHeader home={paths.library} />
      <section className='flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center'>
        <Eyebrow rise={0}>Something went wrong</Eyebrow>
        <PageTitle rise={120} className='mt-5'>
          A page came loose from its binding.
        </PageTitle>
        <div
          className='mt-10 flex animate-rise flex-wrap justify-center gap-3'
          style={{ animationDelay: '240ms' }}
        >
          <Button onClick={() => window.location.reload()}>Try again</Button>
          <ButtonLink to={paths.library} variant='pill'>
            Back to your books
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
