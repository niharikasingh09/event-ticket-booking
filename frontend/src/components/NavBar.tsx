import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { CATEGORY_ORDER, categoryLabel } from '../lib/categoryInfo';
import { CITIES } from '../lib/cities';
import { Logo } from './Logo';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-brand/10 text-brand' : 'text-ink-soft hover:text-ink'}`;

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const initial = user?.name.trim().charAt(0).toUpperCase();

  function chooseCity(value: string) {
    setCity(value);
    navigate(value ? `/events?city=${encodeURIComponent(value)}` : '/events');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-mist bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link to="/" aria-label="Ticketside" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
            <Logo />
            <span aria-hidden="true">Ticketside</span>
          </Link>
          <div className="relative hidden sm:block">
            <label htmlFor="nav-city" className="sr-only">City</label>
            <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10zm0-7.5A2.5 2.5 0 1 0 10 5.5a2.5 2.5 0 0 0 0 5z" clipRule="evenodd" />
            </svg>
            <select id="nav-city" value={city} onChange={(e) => chooseCity(e.target.value)} className="h-10 rounded-xl border border-mist bg-paper pl-9 pr-3 text-sm font-semibold text-ink hover:border-ink-soft">
              <option value="">All cities</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
          <NavLink to="/events" className={link}>Events</NavLink>
          {user ? (
            <>
              <NavLink to="/bookings" className={link}>My bookings</NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className={link}>Manage events</NavLink>}
              <span className="mx-2 hidden h-6 w-px bg-mist sm:block" />
              <span className="flex items-center gap-2" title={user.email}>
                <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-brand to-stub text-sm font-bold text-white">{initial}</span>
                <span className="hidden text-sm font-semibold md:inline">{user.name}</span>
              </span>
              <button type="button" onClick={logout} className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-soft hover:text-ink">
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link}>Sign in</NavLink>
              <NavLink to="/register" className={link}>Create account</NavLink>
            </>
          )}
        </nav>
      </div>
      <nav aria-label="Categories" className="border-t border-mist/70">
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          {CATEGORY_ORDER.map((category) => (
            <li key={category} className="shrink-0">
              <Link to={`/events?category=${category}`} className="block px-3 py-2 text-sm font-medium text-ink-soft hover:text-brand">
                {categoryLabel(category)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
