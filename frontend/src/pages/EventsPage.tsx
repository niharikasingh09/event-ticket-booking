import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import type { EventFilters as ApiFilters, TicketEvent } from '../api/types';
import { BookDialog } from '../components/BookDialog';
import { EMPTY_FILTERS, EventFilters, hasActiveFilters, type FilterValues } from '../components/EventFilters';
import { useToast } from '../components/Toast';
import { TicketCard } from '../components/TicketCard';
import { btn } from '../components/ui';
import { describeError } from '../lib/format';
import { useDebouncedValue } from '../lib/useDebouncedValue';

/** Converts the form's local calendar days into the ISO instants the API expects. */
function toApiFilters(f: FilterValues): ApiFilters {
  return {
    name: f.name,
    venue: f.venue,
    category: f.category,
    minPrice: f.minPrice,
    maxPrice: f.maxPrice,
    dateFrom: f.dateFrom ? new Date(`${f.dateFrom}T00:00:00`).toISOString() : undefined,
    dateTo: f.dateTo ? new Date(`${f.dateTo}T23:59:59.999`).toISOString() : undefined,
  };
}

export function EventsPage() {
  const toast = useToast();
  const [filters, setFilters] = useState<FilterValues>(EMPTY_FILTERS);
  const debounced = useDebouncedValue(filters, 300);
  const [events, setEvents] = useState<TicketEvent[] | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [booking, setBooking] = useState<TicketEvent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);

  // Remember the category list from the unfiltered catalogue so the picker never shrinks while searching.
  const knownCategories = useRef(new Set<string>());

  useEffect(() => {
    let stale = false; // ignore responses that arrive after a newer request started
    setLoadError(null);
    const request = hasActiveFilters(debounced) ? api.searchEvents(toApiFilters(debounced)) : api.listEvents();
    request
      .then((result) => {
        if (stale) return;
        setEvents(result);
        if (!hasActiveFilters(debounced)) {
          result.forEach((e) => knownCategories.current.add(e.category));
          setCategories([...knownCategories.current].sort());
        }
      })
      .catch((error) => !stale && setLoadError(describeError(error)));
    return () => {
      stale = true;
    };
  }, [debounced, reloadKey]);

  async function confirmBooking(tickets: number) {
    if (!booking) return;
    setSubmitting(true);
    setBookError(null);
    try {
      await api.bookEvent(booking.id, tickets);
      toast(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${booking.name}`);
      setBooking(null);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setBookError(describeError(error));
      setReloadKey((key) => key + 1); // seat counts may have changed
    } finally {
      setSubmitting(false);
    }
  }

  const filtering = hasActiveFilters(filters);
  const now = new Date();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">What&rsquo;s on</h1>
        <p className="mt-3 text-lg text-ink-soft" aria-live="polite">
          {events === null
            ? 'Loading events…'
            : `${events.length} ${events.length === 1 ? 'event' : 'events'} ${filtering ? 'match' : 'coming up'}`}
        </p>
      </header>

      <EventFilters values={filters} categories={categories} onChange={setFilters} />

      {loadError && (
        <div role="alert" className="mt-8 rounded-2xl bg-rose/10 p-5 text-rose">
          <p className="font-medium">{loadError}</p>
          <button type="button" className={`${btn.quiet} mt-3`} onClick={() => setReloadKey((k) => k + 1)}>Try again</button>
        </div>
      )}

      {events && events.length === 0 && !loadError && (
        <div className="mt-10 rounded-2xl border-2 border-dashed border-mist p-10 text-center">
          <p className="font-display text-2xl font-bold">{filtering ? 'No events match your filters' : 'Nothing is scheduled yet'}</p>
          <p className="mt-2 text-ink-soft">{filtering ? 'Try a broader search or a wider price range.' : 'Check back soon for new events.'}</p>
          {filtering && <button type="button" className={`${btn.primary} mt-5`} onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
        </div>
      )}

      <ul className="mt-8 grid gap-5">
        {events?.map((event) => (
          <li key={event.id}>
            <TicketCard event={event} now={now} onBook={(e) => { setBookError(null); setBooking(e); }} />
          </li>
        ))}
      </ul>

      {booking && (
        <BookDialog event={booking} submitting={submitting} error={bookError} onConfirm={confirmBooking} onClose={() => setBooking(null)} />
      )}
    </main>
  );
}
