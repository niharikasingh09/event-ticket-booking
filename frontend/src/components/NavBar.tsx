import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-brand/10 text-brand' : 'text-ink-soft hover:text-ink'}`;

function Logo() {
  return (
    <svg viewBox="0 0 36 36" className="size-9" aria-hidden="true">
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6194f" />
          <stop offset="1" stopColor="#5b2fd6" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#logo-grad)" />
      <path d="M8 13h20v3.2a2.3 2.3 0 0 0 0 4.6V24H8v-3.2a2.3 2.3 0 0 0 0-4.6z" fill="#fff" />
      <path d="M22 13v11" stroke="#d6194f" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}

export function NavBar() {
  const { user, logout } = useAuth();
  const initial = user?.name.trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-mist bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <Logo />
          Ticketside
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
          {user ? (
            <>
              <NavLink to="/" end className={link}>Events</NavLink>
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
    </header>
  );
}
