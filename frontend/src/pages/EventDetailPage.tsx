import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import type { TicketEvent } from '../api/types';
import { EventPoster } from '../components/EventPoster';
import { btn } from '../components/ui';
import { categoryBlurb, categoryLabel } from '../lib/categoryInfo';
import { getAvailability } from '../lib/eventStatus';
import { describeError, formatDateParts, formatPrice } from '../lib/format';
import { useBookingFlow } from '../lib/useBookingFlow';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function EventDetailPage() {
  const { id } = useParams();
  const eventId = Number(id);
  const validId = Number.isInteger(eventId) && eventId > 0;
  const [event, setEvent] = useState<TicketEvent | null>(null);
  const [error, setError] = useState<string | null>(validId ? null : 'That event link is not valid.');
  const [reloadKey, setReloadKey] = useState(0);
  const { startBooking, bookingDialog } = useBookingFlow(() => setReloadKey((k) => k + 1));
  useDocumentTitle(event?.name);

  useEffect(() => {
    if (!validId) return;
    let stale = false;
    api.getEvent(eventId)
      .then((result) => {
        if (stale) return;
        setEvent(result);
        setError(null);
      })
      .catch((e) => !stale && setError(describeError(e)));
    return () => {
      stale = true;
    };
  }, [eventId, validId, reloadKey]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <div role="alert" className="rounded-2xl bg-rose/10 p-8 text-rose">
          <p className="text-lg font-semibold">{error}</p>
        </div>
        <Link to="/events" className={`${btn.primary} mt-6`}>Browse all events</Link>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
        <div className="h-72 animate-pulse rounded-3xl bg-mist" />
      </main>
    );
  }

  const now = new Date();
  const availability = getAvailability(event, now);
  const when = formatDateParts(event.startsAt);

  return (
    <main className="w-full">
      <EventPoster category={event.category} className="h-64 sm:h-80">
        <div className="mx-auto flex h-full max-w-6xl flex-col justify-between px-4 py-6 text-white sm:px-6">
          <Link to="/events" className="w-fit rounded-full bg-white/20 px-4 py-1.5 text-sm font-semibold backdrop-blur-sm hover:bg-white/30">← All events</Link>
          <div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">{categoryLabel(event.category)}</span>
            <h1 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{event.name}</h1>
          </div>
        </div>
      </EventPoster>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-10">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-2xl font-extrabold tracking-tight">About this event</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">{categoryBlurb(event.category)}</p>
          </section>
          <section aria-labelledby="know-heading">
            <h2 id="know-heading" className="text-2xl font-extrabold tracking-tight">Good to know</h2>
            <ul className="mt-3 max-w-2xl list-disc space-y-2 pl-5 text-ink-soft marker:text-brand">
              <li>Tickets are confirmed instantly and listed under My bookings.</li>
              <li>You can cancel for free any time before the event starts.</li>
              <li>Event code: {event.code}</li>
            </ul>
          </section>
        </div>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-[0_10px_30px_-14px_rgba(27,27,58,0.4)] lg:sticky lg:top-36">
          <p className="text-sm text-ink-soft">Price per ticket</p>
          <p className="text-4xl font-extrabold">{formatPrice(event.price)}</p>
          <dl className="mt-5 space-y-3 border-t border-mist pt-5 text-sm">
            <div>
              <dt className="font-semibold text-ink">When</dt>
              <dd className="text-ink-soft"><time dateTime={event.startsAt}>{when.full}</time></dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Where</dt>
              <dd className="text-ink-soft">{event.venue}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Availability</dt>
              <dd className={availability.state === 'few-left' ? 'font-semibold text-rose' : 'text-ink-soft'}>
                {availability.label}
              </dd>
            </div>
          </dl>
          <button type="button" className={`${btn.primary} mt-6 w-full py-3`} disabled={!availability.canBook} onClick={() => startBooking(event)}>
            {availability.canBook ? 'Book tickets' : availability.label}
          </button>
        </aside>
      </div>
      {bookingDialog}
    </main>
  );
}
