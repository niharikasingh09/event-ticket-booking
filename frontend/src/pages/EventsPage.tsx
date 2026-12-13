import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import type { EventFilters as ApiFilters, TicketEvent } from '../api/types';
import { EMPTY_FILTERS, EventFilters, hasActiveFilters, type FilterValues } from '../components/EventFilters';
import { TicketCard } from '../components/TicketCard';
import { btn } from '../components/ui';
import { describeError } from '../lib/format';
import { useBookingFlow } from '../lib/useBookingFlow';
import { useDebouncedValue } from '../lib/useDebouncedValue';
import { useDocumentTitle } from '../lib/useDocumentTitle';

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

/** Deep links such as /events?category=concert&city=Mumbai&name=rock pre-fill the filters. */
function filtersFromParams(params: URLSearchParams): FilterValues {
  return {
    ...EMPTY_FILTERS,
    name: params.get('name') ?? '',
    category: params.get('category') ?? '',
    venue: params.get('city') ?? '',
  };
}

export function EventsPage() {
  useDocumentTitle('Events');
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterValues>(() => filtersFromParams(searchParams));
  const debounced = useDebouncedValue(filters, 300);
  const [events, setEvents] = useState<TicketEvent[] | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { startBooking, bookingDialog } = useBookingFlow(() => setReloadKey((key) => key + 1));

  // Following a link (e.g. a nav category) while already on this page changes the URL, so re-apply it.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setFilters(filtersFromParams(searchParams));
  }, [searchParams]);

  // Remember the category list from the unfiltered catalogue so the picker never shrinks while searching.
  const knownCategories = useRef(new Set<string>());

  useEffect(() => {
    let stale = false; // ignore responses that arrive after a newer request started
    setLoadError(null);
    const filtered = hasActiveFilters(debounced);
    if (filtered && knownCategories.current.size === 0) {
      // Arrived via a deep link: still learn the full category list so the chips are complete.
      api.listEvents()
        .then((all) => {
          all.forEach((e) => knownCategories.current.add(e.category));
          setCategories([...knownCategories.current].sort());
        })
        .catch(() => undefined);
    }
    const request = filtered ? api.searchEvents(toApiFilters(debounced)) : api.listEvents();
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

  const filtering = hasActiveFilters(filters);
  const now = new Date();

  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-[#3b1a8f] to-brand text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-brand/30 blur-2xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Find your next live experience
          </h1>
          <p className="mt-3 max-w-xl text-lg text-white/80">
            Concerts, comedy nights, cricket and conferences in cities across India.
          </p>
          <div className="mt-8">
            <EventFilters values={filters} categories={categories} onChange={setFilters} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="mb-6 text-lg font-bold" aria-live="polite">
          {events === null
            ? 'Loading events…'
            : `${events.length} ${events.length === 1 ? 'event' : 'events'} ${filtering ? 'match' : 'coming up'}`}
        </p>

        {loadError && (
          <div role="alert" className="rounded-2xl bg-rose/10 p-5 text-rose">
            <p className="font-medium">{loadError}</p>
            <button type="button" className={`${btn.quiet} mt-3`} onClick={() => setReloadKey((k) => k + 1)}>Try again</button>
          </div>
        )}

        {events === null && !loadError && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => <li key={i} className="h-96 animate-pulse rounded-2xl bg-mist" />)}
          </ul>
        )}

        {events && events.length === 0 && !loadError && (
          <div className="rounded-2xl border-2 border-dashed border-mist bg-white p-10 text-center">
            <p className="text-2xl font-extrabold">{filtering ? 'No events match your filters' : 'Nothing is scheduled yet'}</p>
            <p className="mt-2 text-ink-soft">{filtering ? 'Try a broader search or a wider price range.' : 'Check back soon for new events.'}</p>
            {filtering && <button type="button" className={`${btn.primary} mt-5`} onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
          </div>
        )}

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events?.map((event) => (
            <li key={event.id} className="flex">
              <div className="flex w-full flex-col [&>article]:flex-1">
                <TicketCard event={event} now={now} onBook={startBooking} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {bookingDialog}
    </main>
  );
}
