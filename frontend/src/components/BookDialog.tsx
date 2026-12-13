import { useId, useState } from 'react';
import type { TicketEvent } from '../api/types';
import { clampTickets, formatDateParts, formatPrice } from '../lib/format';
import { Modal } from './Modal';
import { btn, input, labelText } from './ui';

interface BookDialogProps {
  event: TicketEvent;
  submitting: boolean;
  error: string | null;
  onConfirm: (tickets: number) => void;
  onClose: () => void;
}

const stepper =
  'flex size-11 items-center justify-center rounded-xl border border-mist bg-white text-xl font-semibold hover:border-ink disabled:cursor-not-allowed disabled:opacity-40';

/** Lets the user choose how many tickets to book, showing the running total. */
export function BookDialog({ event, submitting, error, onConfirm, onClose }: BookDialogProps) {
  const [tickets, setTickets] = useState(1);
  const inputId = useId();
  const max = event.seatsAvailable;
  const change = (value: number) => setTickets(clampTickets(value, max));
  // Work in cents so the displayed total matches what the server will charge.
  const total = (Math.round(event.price * 100) * tickets) / 100;

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <p className="text-sm text-ink-soft">
        {event.venue} · {formatDateParts(event.startsAt).full}
      </p>

      <label htmlFor={inputId} className={`${labelText} mt-5`}>
        Tickets
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={stepper} aria-label="Remove a ticket" disabled={tickets <= 1 || submitting} onClick={() => change(tickets - 1)}>
          −
        </button>
        <input
          id={inputId}
          type="number"
          min={1}
          max={max}
          value={tickets}
          disabled={submitting}
          onChange={(e) => change(Number(e.target.value))}
          className={`${input} h-11 w-20 text-center`}
        />
        <button type="button" className={stepper} aria-label="Add a ticket" disabled={tickets >= max || submitting} onClick={() => change(tickets + 1)}>
          +
        </button>
        <span className="ml-1 whitespace-nowrap text-sm text-ink-soft">{max} available</span>
      </div>

      <dl className="mt-5 flex items-baseline justify-between rounded-xl bg-paper px-4 py-3">
        <div>
          <dt className="text-sm text-ink-soft">Total</dt>
          <dd className="text-xs text-ink-soft">{formatPrice(event.price)} each</dd>
        </div>
        <dd data-testid="total" className="font-display text-3xl font-extrabold">
          {formatPrice(total)}
        </dd>
      </dl>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-rose/10 px-3 py-2 text-sm text-rose">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className={btn.quiet} onClick={onClose} disabled={submitting}>
          Cancel
        </button>
        <button type="button" className={btn.primary} disabled={submitting} onClick={() => onConfirm(tickets)}>
          {submitting ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </Modal>
  );
}
