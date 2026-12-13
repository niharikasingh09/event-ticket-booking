import { Link } from 'react-router-dom';
import { CATEGORY_ORDER, categoryLabel } from '../lib/categoryInfo';
import { getCategoryTheme } from '../lib/categoryTheme';
import { EventPoster } from './EventPoster';

/** One coloured tile per category, linking to the event list filtered by it. */
export function CategoryTiles({ counts }: { counts?: Record<string, number> }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {CATEGORY_ORDER.map((category) => {
        const count = counts?.[category];
        const theme = getCategoryTheme(category);
        return (
          <li key={category}>
            <Link
              to={`/events?category=${category}`}
              className="group block overflow-hidden rounded-2xl shadow-[0_10px_24px_-14px_rgba(27,27,58,0.45)] transition-transform hover:-translate-y-0.5"
              style={{ color: '#fff', backgroundColor: theme.from }}
            >
              <EventPoster category={category} className="h-28">
                <div className="flex h-full flex-col justify-end p-4">
                  <span className="text-lg font-extrabold leading-tight">{categoryLabel(category)}</span>
                  {count !== undefined && (
                    <span className="text-sm text-white/85">{count} {count === 1 ? 'event' : 'events'}</span>
                  )}
                </div>
              </EventPoster>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
