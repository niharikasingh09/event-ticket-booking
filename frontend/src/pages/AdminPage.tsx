import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import type { EventInput, TicketEvent } from '../api/types';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { useToast } from '../components/Toast';
import { btn } from '../components/ui';
import { describeError, formatDateParts, formatPrice } from '../lib/format';

/** What the admin is currently doing: nothing, creating/editing, restocking or deleting. */
type Action =
  | { kind: 'form'; event?: TicketEvent }
  | { kind: 'seats'; event: TicketEvent }
  | { kind: 'delete'; event: TicketEvent }
  | null;

const rowButton = 'rounded-lg px-2.5 py-1.5 text-sm font-semibold hover:bg-paper';

export function AdminPage() {
  const toast = useToast();
  const [events, setEvents] = useState<TicketEvent[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [action, setAction] = useState<Action>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoadError(null);
    api.listEvents().then(setEvents).catch((e) => setLoadError(describeError(e)));
  }, []);
  useEffect(load, [load]);

  const open = (next: Action) => { setError(null); setAction(next); };

  /** Runs an API call for the open dialog; on success closes it, toasts and refreshes the table. */
  async function run(work: () => Promise<unknown>, successMessage: string) {
    setBusy(true);
    setError(null);
    try {
      await work();
      toast(successMessage);
      setAction(null);
      load();
    } catch (e) {
      setError(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  const saveEvent = (input: EventInput) => {
    const editing = action?.kind === 'form' ? action.event : undefined;
    return editing
      ? run(() => api.updateEvent(editing.id, input), 'Event saved')
      : run(() => api.createEvent(input), 'Event created');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-extrabold tracking-tight">Manage events</h1>
          <p className="mt-3 text-ink-soft">Upcoming events only. Events that have started drop off this list.</p>
        </div>
        <button type="button" className={btn.gold} onClick={() => open({ kind: 'form' })}>Add event</button>
      </header>

      {loadError && (
        <div role="alert" className="mt-8 rounded-2xl bg-rose/10 p-5 text-rose">
          <p className="font-medium">{loadError}</p>
          <button type="button" className={`${btn.quiet} mt-3`} onClick={load}>Try again</button>
        </div>
      )}

      <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-[0_1px_0_var(--color-mist)]">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-mist text-ink-soft">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Code</th>
              <th scope="col" className="px-4 py-3 font-medium">Event</th>
              <th scope="col" className="px-4 py-3 font-medium">Starts</th>
              <th scope="col" className="px-4 py-3 font-medium">Price</th>
              <th scope="col" className="px-4 py-3 font-medium">Seats</th>
              <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {events?.map((event) => (
              <tr key={event.id} className="border-b border-mist/70 last:border-0">
                <td className="px-4 py-3 font-medium">{event.code}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{event.name}</p>
                  <p className="text-ink-soft capitalize">{event.category}</p>
                </td>
                <td className="px-4 py-3 text-ink-soft">{formatDateParts(event.startsAt).full}</td>
                <td className="px-4 py-3">{formatPrice(event.price)}</td>
                <td className="px-4 py-3">{event.seatsAvailable}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button type="button" className={`${rowButton} text-stub`} aria-label={`Edit ${event.name}`} onClick={() => open({ kind: 'form', event })}>Edit</button>
                  <button type="button" className={`${rowButton} text-stub`} aria-label={`Add seats to ${event.name}`} onClick={() => open({ kind: 'seats', event })}>Add seats</button>
                  <button type="button" className={`${rowButton} text-rose`} aria-label={`Delete ${event.name}`} onClick={() => open({ kind: 'delete', event })}>Delete</button>
                </td>
              </tr>
            ))}
            {events?.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-soft">No upcoming events. Add the first one.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {action?.kind === 'form' && (
        <EventFormDialog event={action.event} submitting={busy} error={error} onSubmit={saveEvent} onClose={() => setAction(null)} />
      )}
      {action?.kind === 'seats' && (
        <AddSeatsDialog
          event={action.event}
          submitting={busy}
          error={error}
          onSubmit={(seats) => run(() => api.addSeats(action.event.id, seats), `Added ${seats} ${seats === 1 ? 'seat' : 'seats'}`)}
          onClose={() => setAction(null)}
        />
      )}
      {action?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          confirmLabel="Delete event"
          keepLabel="Keep event"
          busy={busy}
          error={error}
          onConfirm={() => run(() => api.deleteEvent(action.event.id), 'Event deleted')}
          onClose={() => setAction(null)}
        >
          {action.event.name} will be removed for everyone. Events with confirmed bookings can&rsquo;t be deleted.
        </ConfirmDialog>
      )}
    </main>
  );
}
