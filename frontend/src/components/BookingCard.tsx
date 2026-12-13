import type { Booking } from '../api/types';
import { formatDateParts, formatPrice } from '../lib/format';
import { titleCase } from '../lib/categoryTheme';
import { EventPoster } from './EventPoster';
import { btn } from './ui';

interface BookingCardProps {
  booking: Booking;
  cancelling: boolean;
  onCancel: (booking: Booking) => void;
}

/** One booking: a coloured date stub (matching the event's category), the details, and a Cancel button when allowed. */
export function BookingCard({ booking, cancelling, onCancel }: BookingCardProps) {
  const when = formatDateParts(booking.startsAt);
  const cancelled = booking.status === 'cancelled';

  return (
    <article className={`flex overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(27,27,58,0.06),0_10px_24px_-14px_rgba(27,27,58,0.35)] ${cancelled ? 'opacity-75 grayscale-[35%]' : ''}`}>
      <EventPoster category={booking.eventCategory} className="w-24 shrink-0 sm:w-32">
        <div className="flex h-full flex-col items-center justify-center text-white" aria-hidden="true">
          <span className="text-3xl font-extrabold leading-none sm:text-4xl">{when.day}</span>
          <span className="mt-1 text-sm font-semibold">{when.month}</span>
          <span className="mt-2 text-xs text-white/85">{when.time}</span>
        </div>
      </EventPoster>

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`text-lg font-extrabold tracking-tight ${cancelled ? 'line-through decoration-ink-soft/50' : ''}`}>{booking.eventName}</h3>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cancelled ? 'bg-mist text-ink-soft' : 'bg-mint/15 text-mint'}`}>
              {cancelled ? 'Cancelled' : 'Confirmed'}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {booking.venue}, <time dateTime={booking.startsAt}>{when.full}</time>
          </p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm">
            <span className="font-medium">{booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`}</span>
            <span className="text-lg font-extrabold">{formatPrice(booking.totalPrice)}</span>
            <span className="text-xs text-ink-soft">{titleCase(booking.eventCategory)}, booked {formatDateParts(booking.bookedAt).full}</span>
          </p>
        </div>
        {booking.cancellable && (
          <button type="button" className={`${btn.quiet} shrink-0`} disabled={cancelling} onClick={() => onCancel(booking)}>
            Cancel booking
          </button>
        )}
      </div>
    </article>
  );
}
