import type { ReactNode } from 'react';
import { PHONE, useMediaQuery } from '@/shared/lib/useMediaQuery';
import { BookSearch } from './BookSearch';
import { FoundBy } from './FoundPanel';
import type { Finder } from './useFinder';

// A search field for something to find (a book for a list, a list), what
// it finds (`children`) shown by it (FoundBy) once two letters or more are
// typed: typing or going into the field opens it again. As wide as the
// screen on a phone, `className` elsewhere.
export function FinderField({
  finder,
  placeholder,
  focus,
  className,
  children,
}: {
  finder: Finder;
  placeholder: string;
  // The cursor in it as it opens
  focus?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { field, text, setText, open, setOpen } = finder;
  const phone = useMediaQuery(PHONE);
  return (
    <FoundBy
      field={
        <BookSearch
          ref={field}
          grows={false}
          focus={focus}
          value={text}
          onChange={(next) => {
            setText(next);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className={phone ? 'w-full' : className}
        />
      }
      anchor={field}
      open={open && text.trim().length >= 2}
      onClose={() => setOpen(false)}
      width={380}
      className={className}
    >
      {children}
    </FoundBy>
  );
}
