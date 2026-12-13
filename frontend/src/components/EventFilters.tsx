import { useState } from 'react';
import { titleCase } from '../lib/categoryTheme';
import { input, labelText } from './ui';

export interface FilterValues {
  name: string;
  category: string;
  venue: string;
  dateFrom: string;
  dateTo: string;
  minPrice: string;
  maxPrice: string;
}

export const EMPTY_FILTERS: FilterValues = {
  name: '', category: '', venue: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '',
};

export const hasActiveFilters = (filters: FilterValues) =>
  Object.values(filters).some((value) => value.trim() !== '');

/** Quick city shortcuts. Venues include their city, so these simply fill the venue filter. */
export const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Jaipur'];

interface EventFiltersProps {
  values: FilterValues;
  categories: string[];
  onChange: (values: FilterValues) => void;
}

const chip = (active: boolean) =>
  `rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${active ? 'bg-white text-ink shadow' : 'bg-white/15 text-white hover:bg-white/25'}`;

/** Search bar plus category and city chips, designed to sit on the dark hero banner. */
export function EventFilters({ values, categories, onChange }: EventFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const set = (key: keyof FilterValues) => (e: { target: { value: string } }) =>
    onChange({ ...values, [key]: e.target.value });
  const toggle = (key: 'category' | 'venue', value: string) =>
    onChange({ ...values, [key]: values[key] === value ? '' : value });

  return (
    <form role="search" aria-label="Find events" onSubmit={(e) => e.preventDefault()}>
      <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="f-name" className="sr-only">Search by name</label>
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-soft" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 3.4 9.83l3.13 3.14a.75.75 0 1 0 1.06-1.06l-3.14-3.14A5.5 5.5 0 0 0 9 3.5zM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0z" clipRule="evenodd" />
          </svg>
          <input id="f-name" type="search" placeholder="Search events, artists or shows" value={values.name} onChange={set('name')} className="h-12 w-full rounded-xl bg-paper pl-11 pr-4 text-sm placeholder:text-ink-soft/70" />
        </div>
        <button type="button" aria-expanded={expanded} aria-controls="more-filters" onClick={() => setExpanded(!expanded)} className="h-12 rounded-xl border border-mist px-5 text-sm font-semibold text-ink hover:border-ink-soft">
          {expanded ? 'Fewer filters' : 'More filters'}
        </button>
      </div>

      {expanded && (
        <div id="more-filters" className="mt-3 grid gap-4 rounded-2xl bg-white p-5 text-ink shadow-xl sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="f-venue" className={labelText}>Venue</label>
            <input id="f-venue" value={values.venue} onChange={set('venue')} className={input} />
          </div>
          <div>
            <label htmlFor="f-from" className={labelText}>From date</label>
            <input id="f-from" type="date" value={values.dateFrom} onChange={set('dateFrom')} className={input} />
          </div>
          <div>
            <label htmlFor="f-to" className={labelText}>To date</label>
            <input id="f-to" type="date" value={values.dateTo} onChange={set('dateTo')} className={input} />
          </div>
          <div>
            <label htmlFor="f-min" className={labelText}>Min price (₹)</label>
            <input id="f-min" type="number" min={0} step="1" value={values.minPrice} onChange={set('minPrice')} className={input} />
          </div>
          <div>
            <label htmlFor="f-max" className={labelText}>Max price</label>
            <input id="f-max" type="number" min={0} step="1" value={values.maxPrice} onChange={set('maxPrice')} className={input} />
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3">
        <div role="group" aria-label="Category" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-16 text-sm font-medium text-white/70">Category</span>
          <button type="button" aria-pressed={values.category === ''} className={chip(values.category === '')} onClick={() => onChange({ ...values, category: '' })}>All</button>
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={values.category === c} className={chip(values.category === c)} onClick={() => toggle('category', c)}>
              {titleCase(c)}
            </button>
          ))}
        </div>
        <div role="group" aria-label="City" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-16 text-sm font-medium text-white/70">City</span>
          {CITIES.map((city) => (
            <button key={city} type="button" aria-pressed={values.venue === city} className={chip(values.venue === city)} onClick={() => toggle('venue', city)}>
              {city}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
