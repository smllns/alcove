import { useEffect, useId, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { ChoiceCapsule } from '@/shared/ui/ChoiceCapsule';
import { labelClass } from '@/shared/ui/fieldStyles';
import { NumberInput } from '@/shared/ui/NumberInput';
import { IconButton } from '@/shared/ui/IconButton';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import {
  pageAt,
  percentOf,
  useProgressUnit,
  type ProgressUnit,
} from './progressUnit';

// How long after the last step or drag the page is kept
const SETTLE_MS = 600;

const units: { value: ProgressUnit; label: string }[] = [
  { value: 'page', label: 'Pages' },
  { value: 'percent', label: '%' },
];

// The page the reader is on, of how many there are and how much of it
// that is: typed (kept as the field's left or Enter pressed), stepped a
// page at a time, or, with the pages known, dragged along the line filling
// with gold (kept a moment after the last step or drag, or as the page is
// left). With the pages known, it can be told in percent instead, a
// percent a step, the page worked out from it. A book with no pages known
// says only the page.
export function PageField({
  page,
  pages,
  onChange,
  className,
}: {
  page?: number;
  pages?: number;
  onChange: (page: number | undefined) => void;
  className?: string;
}) {
  const id = useId();
  const [chosen, setUnit] = useProgressUnit();
  const unit = pages ? chosen : 'page';
  const percent = unit === 'percent' && pages;
  // In the unit shown, a page and back
  const told = (at: number) => (percent ? percentOf(at, percent) : at);
  const toPage = (n: number) => (percent ? pageAt(n, percent) : n);
  // What's being typed, in the unit shown, and the page stepped or
  // dragged to, until they're kept
  const [text, setText] = useState<string | null>(null);
  const [moved, setMoved] = useState<number | null>(null);
  const fit = (next: number) => Math.max(0, Math.min(next, pages ?? Infinity));
  const shown =
    text !== null ? fit(toPage(Number(text))) : (moved ?? page ?? 0);
  // What's still to be kept, for a step or drag left unkept to be kept
  // as the field goes
  const unkept = useRef<(() => void) | null>(null);
  const timer = useRef<number>(undefined);
  const keep = (next: number) => {
    window.clearTimeout(timer.current);
    unkept.current = null;
    setText(null);
    setMoved(null);
    if (next !== (page ?? 0)) onChange(next || undefined);
  };
  const settle = (next: number) => {
    const at = fit(next);
    setMoved(at);
    window.clearTimeout(timer.current);
    unkept.current = () => keep(at);
    timer.current = window.setTimeout(unkept.current, SETTLE_MS);
  };
  useEffect(() => () => unkept.current?.(), []);
  // A step on in the unit shown, at least a page however few there are
  const step = (by: number) => {
    const next = toPage(told(shown) + by);
    settle(next === shown ? shown + by : next);
  };

  return (
    <div className={cn('max-w-md', className)}>
      {/* What's told, and the unit it's told in, over the field: changing
          one never moves the other */}
      <div className='mb-2 flex min-h-10 items-center justify-between gap-3'>
        <label htmlFor={id} className={labelClass}>
          {percent ? 'Read' : 'On page'}
        </label>
        {pages ? (
          <ChoiceCapsule
            label='Tell it in'
            options={units}
            current={unit}
            onChange={setUnit}
            words
          />
        ) : null}
      </div>
      <div className='flex flex-wrap items-center gap-x-2.5 gap-y-1'>
        <IconButton
          aria-label={percent ? 'A percent back' : 'A page back'}
          onClick={() => step(-1)}
          className='size-7'
        >
          <Minus size={13} />
        </IconButton>
        <NumberInput
          id={id}
          value={text ?? (shown ? String(told(shown)) : '')}
          placeholder='—'
          onDigits={setText}
          onBlur={() => text !== null && keep(shown)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
        />
        <IconButton
          aria-label={percent ? 'A percent on' : 'A page on'}
          onClick={() => step(1)}
          className='size-7'
        >
          <Plus size={13} />
        </IconButton>
        {pages ? (
          <span className='text-sm text-ink-soft'>
            {percent ? (
              <>
                %
                {shown ? (
                  <span className='text-muted'> · page {shown}</span>
                ) : null}
              </>
            ) : (
              <>
                of {pages.toLocaleString('en')}
                {shown ? (
                  <span className='text-muted'>
                    {' '}
                    · {percentOf(shown, pages)}%
                  </span>
                ) : null}
              </>
            )}
          </span>
        ) : null}
      </div>
      {pages ? (
        // The line itself, with a knob where the reader's got to, dragged
        // by a slider laid over it unseen
        <div className='relative mt-2 flex h-6 items-center'>
          <ProgressBar
            value={shown}
            max={pages}
            label='How far you’ve read'
            className='w-full'
          />
          <span
            aria-hidden
            className='pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full border-2 border-gold bg-surface shadow-sm'
            style={{ left: `${(Math.min(shown, pages) / pages) * 100}%` }}
          />
          <input
            type='range'
            min={0}
            max={pages}
            value={Math.min(shown, pages)}
            aria-label='Drag to how far you’ve got'
            onChange={(e) => settle(Number(e.target.value))}
            className='absolute inset-0 w-full cursor-pointer opacity-0'
          />
        </div>
      ) : null}
    </div>
  );
}
