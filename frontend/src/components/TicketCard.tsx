import { Link } from 'react-router-dom';
import type { TicketEvent } from '../api/types';
import { formatDateParts, formatPrice } from '../lib/format';
import { getAvailability } from '../lib/eventStatus';
import { EventPoster } from './EventPoster';
import { btn } from './ui';

interface TicketCardProps {
  event: TicketEvent;
  now: Date;
  onBook: (event: TicketEvent) => void;
}

const PinIcon = () => (
  <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-ink-soft" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M10 18s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10zm0-7.5A2.5 2.5 0 1 0 10 5.5a2.5 2.5 0 0 0 0 5z" clipRule="evenodd" />
  </svg>
);
const ClockIcon = () => (
  <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-ink-soft" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm.75-12.25a.75.75 0 0 0-1.5 0v4.5c0 .27.14.52.37.65l3 1.75a.75.75 0 1 0 .76-1.3l-2.63-1.53V5.75z" clipRule="evenodd" />
  </svg>
);

/** An event as a ticket: coloured poster on top, a perforated tear line, then details and the Book button. */
export function TicketCard({ event, now, onBook }: TicketCardProps) {
  const when = formatDateParts(event.startsAt);
  const availability = getAvailability(event, now);
  const showBadge = availability.state !== 'available';

  return (
    <article className="group flex flex-col rounded-2xl bg-white shadow-[0_1px_2px_rgba(27,27,58,0.06),0_10px_24px_-14px_rgba(27,27,58,0.35)] transition-shadow hover:shadow-[0_1px_2px_rgba(27,27,58,0.06),0_18px_34px_-14px_rgba(27,27,58,0.45)]">
      <Link to={`/events/${event.id}`} tabIndex={-1} aria-hidden="true" className="block">
      <EventPoster category={event.category} className="h-44 rounded-t-2xl">
        <div className="flex h-full flex-col justify-between p-4">
          <div className="flex items-start justify-between">
            <div className="rounded-xl bg-white px-3 py-1.5 text-center shadow-sm" aria-hidden="true">
              <p className="text-xl font-extrabold leading-none text-ink">{when.day}</p>
              <p className="mt-0.5 text-xs font-semibold text-brand">{when.month}</p>
            </div>
            {showBadge && (
              <span className={`rounded-full px-3 py-1 text-xs font-bold shadow-sm ${availability.state === 'few-left' ? 'bg-gold text-ink' : 'bg-ink/80 text-white'}`}>
                {availability.label}
              </span>
            )}
          </div>
          <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur-sm">
            {event.category}
          </span>
        </div>
      </EventPoster>
      </Link>

      {/* Tear line: dashed rule with notches that "bite" into both edges of the ticket. */}
      <div className="relative h-0 border-t-2 border-dashed border-mist" aria-hidden="true">
        <span className="absolute -left-2.5 -top-[11px] size-5 rounded-full bg-paper" />
        <span className="absolute -right-2.5 -top-[11px] size-5 rounded-full bg-paper" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-extrabold leading-snug tracking-tight">
          <Link to={`/events/${event.id}`} className="hover:text-brand">{event.name}</Link>
        </h3>
        <p className="mt-2 flex gap-2 text-sm text-ink-soft">
          <PinIcon />
          <span>{event.venue}</span>
        </p>
        <p className="mt-1.5 flex gap-2 text-sm text-ink-soft">
          <ClockIcon />
          <time dateTime={event.startsAt}>{`${when.weekday}, ${when.day} ${when.month} · ${when.time}`}</time>
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xs text-ink-soft">Price per ticket</p>
            <p className="text-2xl font-extrabold leading-tight">{formatPrice(event.price)}</p>
          </div>
          <button type="button" className={btn.primary} disabled={!availability.canBook} onClick={() => onBook(event)}>
            {availability.canBook ? 'Book tickets' : availability.label}
          </button>
        </div>
      </div>
    </article>
  );
}
