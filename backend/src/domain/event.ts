/** An event people can book tickets for. `price` is in currency units (e.g. 49.99). */
export interface TicketEvent {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  /** ISO-8601 UTC timestamp of when the event starts. */
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export type NewEvent = Omit<TicketEvent, 'id'>;
export type EventPatch = Partial<NewEvent>;

/** Optional criteria for searching upcoming events; all supplied criteria must match. */
export interface EventSearchFilters {
  /** Case-insensitive substring of the event name. */
  name?: string;
  /** Case-insensitive substring of the venue. */
  venue?: string;
  /** Exact category, case-insensitive. */
  category?: string;
  /** Inclusive lower bound on the start time (ISO UTC). */
  startsFrom?: string;
  /** Inclusive upper bound on the start time (ISO UTC). */
  startsTo?: string;
  minPrice?: number;
  maxPrice?: number;
}
