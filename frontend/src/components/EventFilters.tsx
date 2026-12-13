import { useState } from 'react';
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

interface EventFiltersProps {
  values: FilterValues;
  categories: string[];
  onChange: (values: FilterValues) => void;
}

/** Search box, category picker and a collapsible set of venue, date and price filters. */
export function EventFilters({ values, categories, onChange }: EventFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const set = (key: keyof FilterValues) => (e: { target: { value: string } }) =>
    onChange({ ...values, [key]: e.target.value });

  return (
    <form role="search" aria-label="Find events" onSubmit={(e) => e.preventDefault()} className="rounded-2xl bg-white p-4 shadow-[0_1px_0_var(--color-mist)] sm:p-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_14rem]">
        <div>
          <label htmlFor="f-name" className={labelText}>Search by name</label>
          <input id="f-name" type="search" placeholder="Try “jazz” or “summit”" value={values.name} onChange={set('name')} className={input} />
        </div>
        <div>
          <label htmlFor="f-category" className={labelText}>Category</label>
          <select id="f-category" value={values.category} onChange={set('category')} className={input}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
          </select>
        </div>
      </div>

      <button type="button" aria-expanded={expanded} aria-controls="more-filters" onClick={() => setExpanded(!expanded)} className="mt-3 text-sm font-semibold text-stub underline underline-offset-2">
        {expanded ? 'Fewer filters' : 'More filters'}
      </button>

      {expanded && (
        <div id="more-filters" className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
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
            <label htmlFor="f-min" className={labelText}>Min price</label>
            <input id="f-min" type="number" min={0} step="0.01" value={values.minPrice} onChange={set('minPrice')} className={input} />
          </div>
          <div>
            <label htmlFor="f-max" className={labelText}>Max price</label>
            <input id="f-max" type="number" min={0} step="0.01" value={values.maxPrice} onChange={set('maxPrice')} className={input} />
          </div>
        </div>
      )}
    </form>
  );
}
