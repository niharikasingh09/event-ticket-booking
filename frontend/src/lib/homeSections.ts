import type { TicketEvent } from '../api/types';
import { LOW_SEATS_THRESHOLD } from './eventStatus';

const startMs = (event: TicketEvent) => new Date(event.startsAt).getTime();
const bySoonest = (a: TicketEvent, b: TicketEvent) => startMs(a) - startMs(b);
const upcoming = (events: TicketEvent[], now: Date) => events.filter((e) => startMs(e) > now.getTime());

/** The next few events that have not started yet, soonest first. */
export const nextUp = (events: TicketEvent[], now: Date, limit: number): TicketEvent[] =>
  upcoming(events, now).sort(bySoonest).slice(0, limit);

/** Upcoming events that are nearly full (not sold out), emptiest last. */
export const sellingFast = (events: TicketEvent[], now: Date): TicketEvent[] =>
  upcoming(events, now)
    .filter((e) => e.seatsAvailable > 0 && e.seatsAvailable <= LOW_SEATS_THRESHOLD)
    .sort((a, b) => a.seatsAvailable - b.seatsAvailable || bySoonest(a, b));

/** Events starting on the coming Saturday or Sunday (today counts if it is one), in the viewer's local time. */
export function thisWeekend(events: TicketEvent[], now: Date): TicketEvent[] {
  const daysToSunday = (7 - now.getDay()) % 7;
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysToSunday, 23, 59, 59, 999);
  return upcoming(events, now)
    .filter((e) => {
      const start = new Date(e.startsAt);
      return start <= end && (start.getDay() === 6 || start.getDay() === 0);
    })
    .sort(bySoonest);
}

export function countByCategory(events: TicketEvent[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const event of events) {
    const key = event.category.trim().toLowerCase();
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
