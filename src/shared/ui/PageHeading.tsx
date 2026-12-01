import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

// The heading block every page opens with: a small spaced-out eyebrow, a big
// serif title, a quiet lead line.
//
// `rise` (ms) fades the element up into place after that delay; leave it out
// for no entrance animation.

type TextProps = {
  children: ReactNode;
  className?: string;
  rise?: number;
};

const riseStyle = (rise?: number): CSSProperties | undefined =>
  rise === undefined ? undefined : { animationDelay: `${rise}ms` };

// The small spaced-out line over the title
export function Eyebrow({ children, className, rise }: TextProps) {
  return (
    <p
      className={cn(
        'text-xs uppercase tracking-[0.32em] text-muted',
        rise !== undefined && 'animate-rise',
        className,
      )}
      style={riseStyle(rise)}
    >
      {children}
    </p>
  );
}

const titleSizes = {
  // Short, heading a page that's soon into its own headings (the stats)
  xs: 'text-[2rem] sm:text-[2.25rem]',
  // Beside something on a wide screen (settings, over its index)
  sm: 'text-[2.5rem] sm:text-5xl lg:text-[2.6rem]',
  md: 'text-[2.75rem] sm:text-6xl',
  lg: 'text-5xl sm:text-7xl',
};

// A word too long for the line (a book's title in Russian, say) is
// hyphenated by the rules of its language (`lang`), or else broken where
// it meets the edge, rather than running out past it
export function PageTitle({
  children,
  className,
  rise,
  size = 'md',
  lang,
}: TextProps & { size?: keyof typeof titleSizes; lang?: string }) {
  return (
    <h1
      lang={lang}
      className={cn(
        'font-serif leading-[0.95] tracking-tighter hyphens-auto wrap-break-word',
        titleSizes[size],
        rise !== undefined && 'animate-rise',
        className,
      )}
      style={riseStyle(rise)}
    >
      {children}
    </h1>
  );
}

// The quiet line under the title
export function Lead({ children, className, rise }: TextProps) {
  return (
    <p
      className={cn(
        'text-[0.9375rem] leading-6 text-muted sm:leading-7',
        rise !== undefined && 'animate-rise',
        className,
      )}
      style={riseStyle(rise)}
    >
      {children}
    </p>
  );
}

// Anything else on the page rising in its turn with them, `delay` ms in;
// any other attributes (an id, aria-…) passed on to it
export function Rise({
  children,
  delay,
  className,
  as: Tag = 'div',
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, 'style'> & {
  children: ReactNode;
  delay: number;
  as?: 'div' | 'p' | 'ol' | 'ul' | 'li' | 'section';
}) {
  return (
    <Tag
      {...rest}
      className={cn('animate-rise', className)}
      style={riseStyle(delay)}
    >
      {children}
    </Tag>
  );
}

// The three together, one after another, over a page's own content
export function PageHeading({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead: ReactNode;
}) {
  return (
    <>
      <Eyebrow rise={0}>{eyebrow}</Eyebrow>
      <PageTitle rise={80} className='mt-3 sm:mt-4'>
        {title}
      </PageTitle>
      <Lead rise={160} className='mt-4 mb-10 sm:mt-5 sm:mb-12'>
        {lead}
      </Lead>
    </>
  );
}
