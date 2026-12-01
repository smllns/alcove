import { cn } from '@/shared/lib/cn';
import { TransitionLink } from './TransitionLink';

// The word "alcove" as it's set wherever it's the name: its letters drawn
// close, but for a little more room after the a (whose tail would run into
// the l's foot) and the c (the preloader's word, drawn in
// SVG, keeps the same room: WordmarkFill)
export function AlcoveWord() {
  return (
    <>
      <span className='mr-[0.09em]'>a</span>l
      <span className='mr-[0.05em]'>c</span>ove
    </>
  );
}

// alcove's name as it's set at the top of a page and the foot of one: the
// serif word drawn close, with its gold full stop
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('text-glow font-serif tracking-[-0.04em]', className)}>
      <AlcoveWord />
      <span className='text-accent'>.</span>
    </span>
  );
}

// Leads home: the start page for guests, the library once signed in
export function Logo({
  className,
  to = '/',
}: {
  className?: string;
  to?: string;
}) {
  return (
    <TransitionLink
      to={to}
      transition='back'
      aria-label={to === '/' ? 'Alcove home' : 'My books'}
      className={className}
    >
      <LogoMark className='text-xl sm:text-2xl' />
    </TransitionLink>
  );
}
