import { useState, type FormEvent } from 'react';
import type { TicketEvent } from '../api/types';
import { Modal } from './Modal';
import { btn, input, labelText } from './ui';

interface AddSeatsDialogProps {
  event: TicketEvent;
  submitting: boolean;
  error: string | null;
  onSubmit: (seats: number) => void;
  onClose: () => void;
}

export function AddSeatsDialog({ event, submitting, error, onSubmit, onClose }: AddSeatsDialogProps) {
  const [seats, setSeats] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit(Number(seats));
  }

  return (
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <form onSubmit={submit}>
        <p className="text-sm text-ink-soft">{event.seatsAvailable} seats are available right now.</p>
        <label htmlFor="add-seats" className={`${labelText} mt-4`}>Seats to add</label>
        <input id="add-seats" type="number" required min={1} step={1} value={seats} onChange={(e) => setSeats(e.target.value)} className={input} />
        {error && <p role="alert" className="mt-4 rounded-lg bg-rose/10 px-3 py-2 text-sm text-rose">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={btn.quiet} onClick={onClose} disabled={submitting}>Cancel</button>
          <button type="submit" className={btn.primary} disabled={submitting}>{submitting ? 'Adding…' : 'Add seats'}</button>
        </div>
      </form>
    </Modal>
  );
}
