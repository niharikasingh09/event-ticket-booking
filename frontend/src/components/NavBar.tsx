import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`;

function TicketMark() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#151a3d" />
      <path d="M7 12h18v3a2 2 0 0 0 0 4v3H7v-3a2 2 0 0 0 0-4z" fill="#ffc233" />
    </svg>
  );
}

export function NavBar() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-mist bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          <TicketMark />
          Ticketside
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
          {user ? (
            <>
              <NavLink to="/" end className={link}>Events</NavLink>
              <NavLink to="/bookings" className={link}>My bookings</NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className={link}>Manage events</NavLink>}
              <span className="mx-2 hidden h-5 w-px bg-mist sm:block" />
              <span className="hidden text-sm text-ink-soft md:inline">{user.name}</span>
              <button type="button" onClick={logout} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink">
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
