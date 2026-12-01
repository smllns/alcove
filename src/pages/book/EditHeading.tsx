import type { ReactNode } from 'react';
import { Eyebrow, PageTitle, Rise } from '@/shared/ui/PageHeading';

// The top of a page for changing a book: "Edit" over its title, rising in
// turn, then its form (`children`) after them
export function EditHeading({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <Eyebrow rise={0}>Edit</Eyebrow>
      <PageTitle rise={80} className='mt-3 mb-10 text-balance sm:mt-4 sm:mb-12'>
        {title}
      </PageTitle>
      <Rise delay={160}>{children}</Rise>
    </>
  );
}
