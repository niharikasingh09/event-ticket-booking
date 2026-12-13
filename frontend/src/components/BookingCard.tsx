import type { Booking } from '../api/types';
import { formatDateParts, formatPrice } from '../lib/format';
import { btn } from './ui';

interface BookingCardProps {
  booking: Booking;
  cancelling: boolean;
  onCancel: (booking: Booking) => void;
}

/** One row of "My bookings": what was booked, what it cost, and whether it can still be cancelled. */
export function BookingCard({ booking, cancelling, onCancel }: BookingCardProps) {
  const when = formatDateParts(booking.startsAt);
  const cancelled = booking.status === 'cancelled';

  return (
    <article className={`flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-[0_1px_0_var(--color-mist)] sm:flex-row sm:items-center sm:justify-between ${cancelled ? 'opacity-70' : ''}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`font-display text-xl font-bold tracking-tight ${cancelled ? 'line-through decoration-ink-soft/50' : ''}`}>{booking.eventName}</h3>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cancelled ? 'bg-mist text-ink-soft' : 'bg-mint/15 text-mint'}`}>
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          {booking.venue} · <time dateTime={booking.startsAt}>{when.full}</time>
        </p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm">
          <span>{booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`}</span>
          <span className="font-display text-lg font-bold">{formatPrice(booking.totalPrice)}</span>
          <span className="text-ink-soft">Booked {formatDateParts(booking.bookedAt).full}</span>
        </p>
      </div>
      {booking.cancellable && (
        <button type="button" className={btn.quiet} disabled={cancelling} onClick={() => onCancel(booking)}>
          Cancel booking
        </button>
      )}
    </article>
  );
}
