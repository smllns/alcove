import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

// A row led by a large line and a small one under it, a picture before
// them if there is one (`icon`) and what to do at the end (`action`). A
// `danger` one is a heading of its own, in red.
export function HeadlineRow({
  title,
  line,
  action,
  icon,
  danger = false,
  className,
}: {
  title: ReactNode;
  line: ReactNode;
  action: ReactNode;
  icon?: ReactNode;
  danger?: boolean;
  className?: string;
}) {
  const Title = danger ? 'h2' : 'p';
  return (
    <div
      className={cn('flex flex-wrap items-center gap-x-6 gap-y-4', className)}
    >
      {icon}
      <div className='min-w-0 flex-1'>
        <Title
          className={cn(
            'font-serif text-xl tracking-[-0.01em]',
            danger && 'text-danger',
          )}
        >
          {title}
        </Title>
        <p className='mt-1 text-sm text-muted'>{line}</p>
      </div>
      {action}
    </div>
  );
}
