import type { ReactNode } from 'react';
import { Eyebrow, PageTitle, Rise } from './PageHeading';

// A page with only something to say, in the middle of it: the header
// (`header`), a small word over a big line, and the ways on from there
// (`children`, laid out by `className`)
export function MessagePage({
  header,
  eyebrow,
  title,
  className,
  children,
}: {
  header: ReactNode;
  eyebrow: ReactNode;
  title: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <main className='bg-paper flex min-h-screen flex-col text-ink'>
      {header}
      <section className='flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center'>
        <Eyebrow rise={0}>{eyebrow}</Eyebrow>
        <PageTitle rise={120} className='mt-5'>
          {title}
        </PageTitle>
        <Rise delay={240} className={className}>
          {children}
        </Rise>
      </section>
    </main>
  );
}
