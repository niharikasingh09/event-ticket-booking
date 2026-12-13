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
