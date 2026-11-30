import type { ReactNode } from 'react';
import { paths } from '@/shared/config/paths';
import { ThemeToggle } from '@/shared/theme';
import { BackLink } from '@/shared/ui/BackLink';
import { Eyebrow, Lead, PageTitle } from '@/shared/ui/PageHeading';
import { SiteHeader } from '@/shared/ui/SiteHeader';

// Around the pages for a forgotten password, as logging in is laid out:
// the way back to logging in, what this is, a title and a line, then what
// to do
export function PasswordFrame({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className='bg-paper flex min-h-screen flex-col text-ink'>
      <SiteHeader>
        <ThemeToggle />
      </SiteHeader>
      <section className='mx-auto w-full max-w-sm flex-1 px-6 pb-16 pt-3 sm:pt-6'>
        <BackLink to={paths.login} />
        <Eyebrow rise={80}>{eyebrow}</Eyebrow>
        <PageTitle rise={160} className='mt-3 sm:mt-4'>
          {title}
        </PageTitle>
        <Lead rise={240} className='mt-4 sm:mt-5'>
          {lead}
        </Lead>
        <div
          className='mt-8 animate-rise sm:mt-10'
          style={{ animationDelay: '320ms' }}
        >
          {children}
        </div>
      </section>
    </main>
  );
}
