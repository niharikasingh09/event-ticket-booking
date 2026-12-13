import { useState, type FormEvent } from 'react';
import type { EventInput, TicketEvent } from '../api/types';
import { fromLocalInput, toLocalInput } from '../lib/format';
import { Modal } from './Modal';
import { btn, input, labelText } from './ui';

interface EventFormDialogProps {
  /** When set, the form edits this event; otherwise it creates a new one. */
  event?: TicketEvent;
  submitting: boolean;
  error: string | null;
  onSubmit: (input: EventInput) => void;
  onClose: () => void;
}

const SUGGESTED_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'festival', 'workshop'];

export function EventFormDialog({ event, submitting, error, onSubmit, onClose }: EventFormDialogProps) {
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? '',
    startsAt: event ? toLocalInput(event.startsAt) : '',
    price: event ? String(event.price) : '',
    seatsAvailable: event ? String(event.seatsAvailable) : '',
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      startsAt: fromLocalInput(form.startsAt),
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    });
  }

  return (
    <Modal title={event ? `Edit ${event.name}` : 'Add an event'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ev-code" className={labelText}>Event code</label>
            <input id="ev-code" required maxLength={40} value={form.code} onChange={set('code')} className={input} aria-describedby="ev-code-hint" />
            <p id="ev-code-hint" className="mt-1 text-xs text-ink-soft">Must be unique, e.g. JAZZ-2030.</p>
          </div>
          <div>
            <label htmlFor="ev-category" className={labelText}>Category</label>
            <input id="ev-category" required list="ev-categories" value={form.category} onChange={set('category')} className={input} />
            <datalist id="ev-categories">{SUGGESTED_CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
        </div>
        <div>
          <label htmlFor="ev-name" className={labelText}>Name</label>
          <input id="ev-name" required value={form.name} onChange={set('name')} className={input} />
        </div>
        <div>
          <label htmlFor="ev-venue" className={labelText}>Venue</label>
          <input id="ev-venue" required value={form.venue} onChange={set('venue')} className={input} />
        </div>
        <div>
          <label htmlFor="ev-start" className={labelText}>Date and time</label>
          <input id="ev-start" type="datetime-local" required value={form.startsAt} onChange={set('startsAt')} className={input} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ev-price" className={labelText}>Ticket price</label>
            <input id="ev-price" type="number" required min={0} step="0.01" value={form.price} onChange={set('price')} className={input} />
          </div>
          <div>
            <label htmlFor="ev-seats" className={labelText}>Seats available</label>
            <input id="ev-seats" type="number" required min={0} step={1} value={form.seatsAvailable} onChange={set('seatsAvailable')} className={input} />
          </div>
        </div>

        {error && <p role="alert" className="rounded-lg bg-rose/10 px-3 py-2 text-sm text-rose">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={btn.quiet} onClick={onClose} disabled={submitting}>Cancel</button>
          <button type="submit" className={btn.primary} disabled={submitting}>
            {submitting ? 'Saving…' : event ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
