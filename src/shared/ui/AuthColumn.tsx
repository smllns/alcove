import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { BackLink } from './BackLink';
import { Eyebrow, Lead, PageTitle, Rise } from './PageHeading';

// The narrow column logging in and its neighbours are laid out in: the way
// back (`back`), what this is, a title and a line, then what to do
// (`children`) and anything under it (`after`), each rising in its turn
export function AuthColumn({
  back,
  eyebrow,
  title,
  lead,
  className,
  children,
  after,
}: {
  back: string;
  eyebrow: ReactNode;
  title: ReactNode;
  lead: ReactNode;
  className?: string;
  children: ReactNode;
  after?: ReactNode;
}) {
  return (
    <section className={cn('mx-auto w-full max-w-sm', className)}>
      <BackLink to={back} />
      <Eyebrow rise={80}>{eyebrow}</Eyebrow>
      <PageTitle rise={160} className='mt-3 sm:mt-4'>
        {title}
      </PageTitle>
      <Lead rise={240} className='mt-4 sm:mt-5'>
        {lead}
      </Lead>
      <Rise delay={320} className='mt-8 sm:mt-10'>
        {children}
      </Rise>
      {after}
    </section>
  );
}
