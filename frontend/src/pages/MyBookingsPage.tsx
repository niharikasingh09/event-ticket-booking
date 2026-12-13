import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Booking } from '../api/types';
import { BookingCard } from '../components/BookingCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { btn } from '../components/ui';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { describeError, formatPrice } from '../lib/format';

export function MyBookingsPage() {
  useDocumentTitle('My bookings');
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pending, setPending] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoadError(null);
    api.myBookings().then(setBookings).catch((e) => setLoadError(describeError(e)));
  }, []);
  useEffect(load, [load]);

  async function confirmCancel() {
    if (!pending) return;
    setCancelling(true);
    setCancelError(null);
    try {
      await api.cancelBooking(pending.id);
      toast('Booking cancelled. Your tickets are back on sale.');
      setPending(null);
      load();
    } catch (error) {
      setCancelError(describeError(error));
    } finally {
      setCancelling(false);
    }
  }

  const now = Date.now();
  const upcoming = bookings?.filter((b) => b.status === 'confirmed' && new Date(b.startsAt).getTime() > now) ?? [];
  const history = bookings?.filter((b) => !upcoming.includes(b)) ?? [];

  const renderList = (list: Booking[]) => (
    <ul className="mt-4 grid gap-4">
      {list.map((b) => (
        <li key={b.id}><BookingCard booking={b} cancelling={cancelling} onCancel={(x) => { setCancelError(null); setPending(x); }} /></li>
      ))}
    </ul>
  );

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">My bookings</h1>
      <p className="mt-2 text-ink-soft">Your tickets, past and upcoming.</p>

      {loadError && (
        <div role="alert" className="mt-8 rounded-2xl bg-rose/10 p-5 text-rose">
          <p className="font-medium">{loadError}</p>
          <button type="button" className={`${btn.quiet} mt-3`} onClick={load}>Try again</button>
        </div>
      )}
      {bookings === null && !loadError && <p className="mt-6 text-ink-soft">Loading your bookings…</p>}

      {bookings?.length === 0 && (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-mist bg-white p-10 text-center">
          <p className="text-2xl font-extrabold">You haven&rsquo;t booked anything yet</p>
          <p className="mt-2 text-ink-soft">Find something worth leaving the house for.</p>
          <Link to="/" className={`${btn.primary} mt-5`}>Browse events</Link>
        </div>
      )}

      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming-h" className="mt-8">
          <h2 id="upcoming-h" className="text-xl font-extrabold">Upcoming</h2>
          {renderList(upcoming)}
        </section>
      )}
      {history.length > 0 && (
        <section aria-labelledby="history-h" className="mt-10">
          <h2 id="history-h" className="text-xl font-extrabold">Cancelled and past</h2>
          {renderList(history)}
        </section>
      )}

      {pending && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Yes, cancel booking"
          keepLabel="Keep booking"
          busy={cancelling}
          error={cancelError}
          onConfirm={confirmCancel}
          onClose={() => setPending(null)}
        >
          {pending.eventName}: {pending.tickets === 1 ? '1 ticket' : `${pending.tickets} tickets`} ({formatPrice(pending.totalPrice)}). The tickets go back on sale straight away.
        </ConfirmDialog>
      )}
    </main>
  );
}
