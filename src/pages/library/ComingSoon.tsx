import { Rise } from '@/shared/ui/PageHeading';
import { SectionIntro } from './SectionIntro';

// A glimpse of what the places will hold
const cards = [
  { title: 'Flat in Berlin', detail: 'Living room · 3 bookcases · 86 books' },
  { title: 'Tall bookcase', detail: 'Shelf 2 · 14 books' },
  { title: 'Not placed yet', detail: 'Books still waiting for a shelf' },
];

// The places before there's anything to place: what they're for, and a
// faint glimpse of them
export function ComingSoon() {
  return (
    <div className='flex flex-col items-center text-center'>
      <SectionIntro eyebrow='Coming soon' title='Your books, room by room'>
        Every home, room, bookcase and shelf, with the books that sit on each.
        Pick a home to see only what’s there.
      </SectionIntro>
      <ul className='mt-12 grid w-full gap-4 text-left sm:grid-cols-2 lg:gap-5 max-w-4xl lg:grid-cols-3'>
        {cards.map((card, i) => (
          <Rise
            as='li'
            key={card.title}
            delay={180 + i * 60}
            className='rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-5'
          >
            <p className='font-serif text-lg leading-snug tracking-[-0.01em] text-ink-soft'>
              {card.title}
            </p>
            <p className='mt-1.5 text-sm leading-6 text-muted'>{card.detail}</p>
          </Rise>
        ))}
      </ul>
    </div>
  );
}
