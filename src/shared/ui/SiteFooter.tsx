import type { CSSProperties } from 'react';
import { Mail } from 'lucide-react';
import { away } from '@/shared/lib/away';
import { cn } from '@/shared/lib/cn';
import { scrollToTop } from '@/shared/lib/motion';
import { iconButtonClass } from './buttonStyles';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { LogoMark } from './Logo';
import { Tooltip } from './Tooltip';

// Who made alcove, and where to find them
const portfolio = 'https://smllns-portfolio.vercel.app/';
const ways = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/smllns/',
    icon: <LinkedinIcon size={14} />,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/smllns',
    icon: <GithubIcon size={14} />,
  },
  {
    label: 'Email',
    href: 'mailto:marysmoly@gmail.com',
    icon: <Mail size={14} />,
  },
];

// Pointed at, lit up in pink neon: the tube itself, its glow round it and
// a little of it inside
const neon =
  'hover:border-neon hover:text-neon hover:shadow-[0_0_6px_rgb(var(--neon)/0.6),0_0_18px_rgb(var(--neon)/0.45),inset_0_0_6px_rgb(var(--neon)/0.35)] focus-visible:border-neon focus-visible:text-neon';

// The foot of a page, as a book's last page says who made it: alcove's
// name as the header sets it (taking the page back up to its top) and the
// year it began; who made it, set a little heavier, its letters turning
// pink and drawing apart to the right when pointed at, into room kept for
// them (moved, not spaced, so nothing beside it shifts), leading to their
// portfolio; and the round buttons the app's
// own are, for LinkedIn, GitHub and mail, lit up in pink neon. Side by side on a wide
// screen; on a phone, one line over the other down the middle. Like the
// header, it lets the pointer through but for its links.
export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer
      data-site-footer
      className={cn(
        'pointer-events-none flex flex-col items-center gap-4 px-5 pt-6 pb-6 text-xs tracking-[0.2em] text-muted uppercase sm:flex-row sm:justify-between sm:px-10 sm:pt-3 sm:pb-8 lg:px-16',
        className,
      )}
    >
      <div className='flex items-center gap-3 sm:gap-4'>
        <button
          type='button'
          onClick={scrollToTop}
          aria-label='Back to top'
          className='pointer-events-auto cursor-pointer text-ink normal-case'
        >
          <LogoMark className='text-lg sm:text-xl' />
        </button>
        <span aria-hidden className='h-4 w-px bg-line' />
        <span>Est. 2026</span>
      </div>
      <div className='flex items-center gap-3 sm:gap-4'>
        <span>
          Made by{' '}
          <a
            href={portfolio}
            {...away(portfolio)}
            aria-label='smllns'
            className='group pointer-events-auto inline-flex pe-2.5 font-medium text-ink transition-colors duration-500 ease-soft hover:text-neon-ink focus-visible:text-neon-ink'
          >
            {[...'smllns'].map((letter, i) => (
              <span
                key={i}
                aria-hidden
                style={{ '--spread': `${i * 2}px` } as CSSProperties}
                className='transition-transform duration-500 ease-soft group-hover:translate-x-(--spread) group-focus-visible:translate-x-(--spread)'
              >
                {letter}
              </span>
            ))}
          </a>
        </span>
        <ul className='flex items-center gap-1.5 tracking-normal normal-case'>
          {ways.map(({ label, href, icon }) => (
            <li key={label}>
              <Tooltip label={label}>
                <a
                  href={href}
                  {...away(href)}
                  aria-label={label}
                  className={iconButtonClass(
                    cn(
                      'pointer-events-auto size-8 text-muted transition-[color,border-color,box-shadow] sm:size-8',
                      neon,
                    ),
                  )}
                >
                  {icon}
                </a>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
