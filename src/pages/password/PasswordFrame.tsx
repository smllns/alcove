import type { ReactNode } from 'react';
import { paths } from '@/shared/config/paths';
import { ThemeToggle } from '@/shared/theme';
import { AuthColumn } from '@/shared/ui/AuthColumn';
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
      <AuthColumn
        back={paths.login}
        eyebrow={eyebrow}
        title={title}
        lead={lead}
        className='flex-1 px-6 pb-16 pt-3 sm:pt-6'
      >
        {children}
      </AuthColumn>
    </main>
  );
}
