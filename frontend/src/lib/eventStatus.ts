import type { TicketEvent } from '../api/types';

export type AvailabilityState = 'available' | 'few-left' | 'sold-out' | 'started';

export interface Availability {
  state: AvailabilityState;
  /** Short text for badges and the book button. */
  label: string;
  canBook: boolean;
}

/** At or below this many seats we nudge people with an "Only N left" badge. */
export const LOW_SEATS_THRESHOLD = 10;

/**
 * Works out what a visitor can do with an event right now.
 * "Started" wins over "sold out": a finished event is not meaningfully "sold out".
 */
export function getAvailability(
  event: Pick<TicketEvent, 'startsAt' | 'seatsAvailable'>,
  now: Date,
): Availability {
  if (new Date(event.startsAt).getTime() <= now.getTime()) {
    return { state: 'started', label: 'Started', canBook: false };
  }
  if (event.seatsAvailable <= 0) {
    return { state: 'sold-out', label: 'Sold out', canBook: false };
  }
  if (event.seatsAvailable <= LOW_SEATS_THRESHOLD) {
    return { state: 'few-left', label: `Only ${event.seatsAvailable} left`, canBook: true };
  }
  return { state: 'available', label: `${event.seatsAvailable} seats left`, canBook: true };
}
