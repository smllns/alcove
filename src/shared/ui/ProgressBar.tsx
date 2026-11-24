import { cn } from '@/shared/lib/cn';

// How far along something is, as a fine line filling with gold: `value`
// of `max`, said in words for screen readers (`label`)
export function ProgressBar({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <span
      role='progressbar'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className={cn(
        'block h-1 overflow-hidden rounded-full bg-ink/10',
        className,
      )}
    >
      <span
        className='block h-full rounded-full bg-gold transition-[width] duration-700 ease-soft'
        style={{ width: `${share * 100}%` }}
      />
    </span>
  );
}
