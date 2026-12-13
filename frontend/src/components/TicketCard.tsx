import type { TicketEvent } from '../api/types';
import { formatDateParts, formatPrice } from '../lib/format';
import { getAvailability, type AvailabilityState } from '../lib/eventStatus';
import { btn } from './ui';

interface TicketCardProps {
  event: TicketEvent;
  now: Date;
  onBook: (event: TicketEvent) => void;
}

const badgeStyle: Record<AvailabilityState, string> = {
  available: 'bg-white/10 text-white/80',
  'few-left': 'bg-gold text-ink',
  'sold-out': 'bg-white/10 text-white/60',
  started: 'bg-white/10 text-white/60',
};

/**
 * An event drawn as a paper ticket: details on the left, a dark perforated stub on the right
 * holding the price and the Book button.
 */
export function TicketCard({ event, now, onBook }: TicketCardProps) {
  const when = formatDateParts(event.startsAt);
  const availability = getAvailability(event, now);
  const dimmed = !availability.canBook;

  return (
    <article className={`flex flex-col overflow-visible rounded-2xl bg-white shadow-[0_1px_0_var(--color-mist),0_12px_28px_-18px_rgba(21,26,61,0.45)] sm:flex-row ${dimmed ? 'opacity-90' : ''}`}>
      <div className="flex flex-1 gap-4 p-5 sm:gap-5 sm:p-6">
        <div className="flex h-[88px] w-[72px] shrink-0 flex-col items-center justify-center rounded-xl bg-paper text-center" aria-hidden="true">
          <span className="text-xs font-medium text-ink-soft">{when.weekday}</span>
          <span className="font-display text-4xl font-extrabold leading-none">{when.day}</span>
          <span className="text-xs font-semibold text-stub">{when.month}</span>
        </div>
        <div className="min-w-0">
          <p className="mb-1 flex items-center gap-2 text-sm text-ink-soft">
            <span className="inline-block size-2 rounded-full bg-stub" aria-hidden="true" />
            <span className="capitalize">{event.category}</span>
          </p>
          <h3 className="font-display text-xl font-bold leading-snug tracking-tight sm:text-2xl">{event.name}</h3>
          <p className="mt-1 text-sm text-ink-soft">{event.venue}</p>
          <p className="mt-0.5 text-sm text-ink-soft">
            <time dateTime={event.startsAt}>{`${when.weekday}, ${when.month} ${when.day} at ${when.time}`}</time>
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-between gap-3 border-t-2 border-dashed border-mist bg-ink px-5 py-4 text-white max-sm:rounded-b-2xl sm:w-52 sm:flex-col sm:items-stretch sm:justify-center sm:rounded-r-2xl sm:border-l-2 sm:border-t-0 sm:py-5">
        {/* Perforation notches: circles in the page colour that "bite" into the ticket edge. */}
        <span aria-hidden="true" className="absolute -top-3 -left-3 size-5 rounded-full bg-paper sm:-top-3 sm:-left-3" />
        <span aria-hidden="true" className="absolute -top-3 -right-3 size-5 rounded-full bg-paper sm:top-auto sm:-bottom-3 sm:-left-3 sm:right-auto" />
        <div>
          <p className="font-display text-3xl font-extrabold leading-none">{formatPrice(event.price)}</p>
          <p className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeStyle[availability.state]}`}>
            {availability.state === 'sold-out' || availability.state === 'started' ? availability.label : availability.label}
          </p>
        </div>
        <button type="button" className={btn.gold} disabled={!availability.canBook} onClick={() => onBook(event)}>
          {availability.canBook ? 'Book tickets' : availability.label}
        </button>
      </div>
    </article>
  );
}
