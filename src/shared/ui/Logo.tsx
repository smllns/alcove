import { cn } from '@/shared/lib/cn';
import { TransitionLink } from './TransitionLink';

// alcove's name as it's set at the top of a page and the foot of one: the
// serif word drawn close, with its gold full stop
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn('text-glow font-serif tracking-[-0.04em]', className)}>
      alcove<span className='text-accent'>.</span>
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
