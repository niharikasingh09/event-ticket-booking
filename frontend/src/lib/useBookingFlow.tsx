import { useState } from 'react';
import { api } from '../api';
import type { TicketEvent } from '../api/types';
import { BookDialog } from '../components/BookDialog';
import { useToast } from '../components/Toast';
import { describeError } from './format';

/**
 * The booking dialog and its submit logic, shared by every page that has a "Book tickets" button.
 * `onChanged` runs after every attempt (success or failure) because seat counts may have moved.
 */
export function useBookingFlow(onChanged: () => void) {
  const toast = useToast();
  const [event, setEvent] = useState<TicketEvent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm(tickets: number) {
    if (!event) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.bookEvent(event.id, tickets);
      toast(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event.name}`);
      setEvent(null);
    } catch (e) {
      setError(describeError(e));
    } finally {
      setSubmitting(false);
      onChanged();
    }
  }

  return {
    startBooking: (target: TicketEvent) => {
      setError(null);
      setEvent(target);
    },
    bookingDialog: event ? (
      <BookDialog event={event} submitting={submitting} error={error} onConfirm={confirm} onClose={() => setEvent(null)} />
    ) : null,
  };
}
