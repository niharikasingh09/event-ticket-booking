import { useId } from 'react';
import { Link } from 'react-router-dom';
import type { TicketEvent } from '../api/types';
import { TicketCard } from './TicketCard';

interface EventRowProps {
  title: string;
  subtitle?: string;
  events: TicketEvent[];
  now: Date;
  onBook: (event: TicketEvent) => void;
  seeAllTo?: string;
}

/** A titled, horizontally scrolling shelf of event cards (snaps card by card on touch screens). */
export function EventRow({ title, subtitle, events, now, onBook, seeAllTo }: EventRowProps) {
  const headingId = useId();
  if (events.length === 0) return null;

  return (
    <section aria-labelledby={headingId} className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id={headingId} className="text-2xl font-extrabold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
        </div>
        {seeAllTo && <Link to={seeAllTo} className="shrink-0 text-sm font-semibold text-stub hover:underline">See all</Link>}
      </div>
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-pl-4 gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-pl-6 sm:px-6">
        {events.map((event) => (
          <li key={event.id} className="flex w-[19rem] shrink-0 snap-start">
            <div className="flex w-full flex-col [&>article]:flex-1">
              <TicketCard event={event} now={now} onBook={onBook} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
