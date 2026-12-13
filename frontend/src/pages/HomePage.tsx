import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { TicketEvent } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { CategoryTiles } from '../components/CategoryTiles';
import { EventRow } from '../components/EventRow';
import { HeroArt } from '../components/HeroArt';
import { btn } from '../components/ui';
import { CITIES } from '../lib/cities';
import { describeError } from '../lib/format';
import { countByCategory, nextUp, sellingFast, thisWeekend } from '../lib/homeSections';
import { photoUrl } from '../lib/photos';
import { useBookingFlow } from '../lib/useBookingFlow';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const STEPS = [
  { title: 'Find an event', text: 'Search by name or browse by city and category. Filter by date and price to narrow it down.' },
  { title: 'Pick your tickets', text: 'Choose how many tickets you need and confirm. Your booking appears in My bookings straight away.' },
  { title: 'Go, or change your mind', text: 'Cancel for free any time before the event starts, and the seats go back on sale.' },
];

function Section({ title, children, tone = 'plain' }: { title: string; children: ReactNode; tone?: 'plain' | 'white' }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={tone === 'white' ? 'bg-white' : undefined}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 id={id} className="mb-6 text-2xl font-extrabold tracking-tight">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function HomePage() {
  useDocumentTitle();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [events, setEvents] = useState<TicketEvent[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { startBooking, bookingDialog } = useBookingFlow(() => setReloadKey((k) => k + 1));
  const signedIn = Boolean(user);

  useEffect(() => {
    if (!signedIn) return;
    let stale = false;
    setLoadError(null);
    api.listEvents()
      .then((result) => !stale && setEvents(result))
      .catch((error) => !stale && setLoadError(describeError(error)));
    return () => {
      stale = true;
    };
  }, [signedIn, reloadKey]);

  function search(event: FormEvent) {
    event.preventDefault();
    const text = query.trim();
    navigate(text ? `/events?${new URLSearchParams({ name: text })}` : '/events');
  }

  const now = new Date();
  const hero = photoUrl('hero');

  return (
    <main>
      <section
        className="relative overflow-hidden bg-gradient-to-br from-navy via-[#3b1a8f] to-brand text-white"
        style={hero ? { backgroundImage: `linear-gradient(105deg, rgba(26,20,70,0.92), rgba(91,47,214,0.55)), url(${hero})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Book live events across India
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Concerts, comedy nights, cricket finals and conferences in Mumbai, Delhi, Bengaluru and more. Pick a seat in a few taps.
            </p>
            <form role="search" onSubmit={search} className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row">
              <label htmlFor="home-search" className="sr-only">Search events</label>
              <input
                id="home-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, artists or shows"
                className="h-12 w-full rounded-xl bg-paper px-4 sm:flex-1 text-sm text-ink placeholder:text-ink-soft/70"
              />
              <button type="submit" className={`${btn.primary} h-12 px-6`}>Search</button>
            </form>
            <ul className="mt-5 flex flex-wrap gap-2">
              {CITIES.map((city) => (
                <li key={city}>
                  <Link to={`/events?city=${city}`} className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold hover:bg-white/25">{city}</Link>
                </li>
              ))}
            </ul>
            {!signedIn && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/register" className={`${btn.primary} px-6 py-3`}>Create a free account</Link>
                <Link to="/login" className="rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold hover:bg-white/10">Sign in</Link>
              </div>
            )}
          </div>
          <div className="hidden justify-center lg:flex"><HeroArt /></div>
        </div>
      </section>

      {signedIn && loadError && (
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          <div role="alert" className="rounded-2xl bg-rose/10 p-5 text-rose">
            <p className="font-medium">{loadError}</p>
            <button type="button" className={`${btn.quiet} mt-3`} onClick={() => setReloadKey((k) => k + 1)}>Try again</button>
          </div>
        </div>
      )}

      {events && (
        <>
          <EventRow title="Coming up soon" subtitle="The next events on the calendar." events={nextUp(events, now, 8)} now={now} onBook={startBooking} seeAllTo="/events" />
          <EventRow title="This weekend" subtitle="Plans for Saturday and Sunday." events={thisWeekend(events, now)} now={now} onBook={startBooking} seeAllTo="/events" />
          <EventRow title="Selling fast" subtitle="Only a few seats left." events={sellingFast(events, now)} now={now} onBook={startBooking} />
        </>
      )}

      <Section title="Browse by category">
        <CategoryTiles counts={events ? countByCategory(events) : undefined} />
      </Section>

      <Section title="How it works" tone="white">
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-stub text-lg font-extrabold text-white">{index + 1}</span>
              <div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-ink-soft">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {!signedIn && (
        <section className="bg-gradient-to-r from-stub to-brand text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12 sm:px-6">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Ready for your next night out?</h2>
              <p className="mt-1 text-white/85">Create an account to see every upcoming event and book in seconds.</p>
            </div>
            <Link to="/register" className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-ink hover:bg-paper">Get started</Link>
          </div>
        </section>
      )}

      {bookingDialog}
    </main>
  );
}
