import { Link } from 'react-router-dom';
import { categoryLabel, CATEGORY_ORDER } from '../lib/categoryInfo';
import { CITIES } from '../lib/cities';
import { Logo } from './Logo';

interface FooterLink {
  label: string;
  to: string;
}

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'All events', to: '/events' },
      ...CATEGORY_ORDER.slice(0, 5).map((c) => ({ label: categoryLabel(c), to: `/events?category=${c}` })),
    ],
  },
  { title: 'Cities', links: CITIES.map((city) => ({ label: city, to: `/events?city=${city}` })) },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Contact us', to: '/contact' },
      { label: 'My bookings', to: '/bookings' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Help centre', to: '/help' },
      { label: 'Terms of use', to: '/terms' },
      { label: 'Privacy policy', to: '/privacy' },
    ],
  },
];

const linkClass = 'text-sm text-white/70 underline-offset-4 hover:text-white hover:underline';

/** Site footer: brand blurb plus four columns of links, then a legal strip. */
export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-6 sm:grid-cols-3 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
            <Logo />
            Ticketside
          </Link>
          <p className="mt-4 max-w-xs text-white/70">Live events across India, booked in a few taps.</p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-base font-bold">{column.title}</h2>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className={linkClass}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-sm text-white/60 sm:px-6">
          <p>© {new Date().getFullYear()} Ticketside. A demonstration project with fictional events.</p>
          <p>Prices are in Indian rupees (₹). Times are shown in your local time.</p>
        </div>
      </div>
    </footer>
  );
}
