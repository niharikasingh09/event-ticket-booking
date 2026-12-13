import type { Clock } from '../clock';
import type { EventPatch, EventSearchFilters, NewEvent, TicketEvent } from '../domain/event';
import { conflict, notFound } from '../errors';
import type { BookingRepository } from '../repositories/bookingRepository';
import type { EventRepository } from '../repositories/eventRepository';

/** Event catalogue management: create, read, update, delete and restock. */
export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: Pick<BookingRepository, 'countConfirmedForEvent'>,
    private readonly clock: Clock,
  ) {}

  create(input: NewEvent): TicketEvent {
    this.assertCodeAvailable(input.code);
    return this.events.insert(input, this.nowIso());
  }

  getById(id: number): TicketEvent {
    const event = this.events.findById(id);
    if (!event) throw notFound('EVENT_NOT_FOUND', `Event ${id} does not exist`);
    return event;
  }

  /** Events that have not started yet, soonest first. */
  listUpcoming(): TicketEvent[] {
    return this.events.listUpcoming(this.nowIso());
  }

  /** Upcoming events matching every supplied filter, soonest first. */
  search(filters: EventSearchFilters): TicketEvent[] {
    return this.events.searchUpcoming(filters, this.nowIso());
  }

  update(id: number, patch: EventPatch): TicketEvent {
    this.getById(id);
    if (patch.code !== undefined) this.assertCodeAvailable(patch.code, id);
    return this.events.update(id, patch, this.nowIso()) as TicketEvent;
  }

  /** Deleting is refused while confirmed bookings exist so customers are never left with dangling tickets. */
  delete(id: number): void {
    this.getById(id);
    const confirmed = this.bookings.countConfirmedForEvent(id);
    if (confirmed > 0) {
      throw conflict(
        'EVENT_HAS_BOOKINGS',
        `Event has ${confirmed} confirmed booking(s) and cannot be deleted`,
      );
    }
    this.events.delete(id);
  }

  addSeats(id: number, seats: number): TicketEvent {
    this.getById(id);
    return this.events.addSeats(id, seats, this.nowIso()) as TicketEvent;
  }

  /** Codes must be unique across events; `ownId` lets an event keep its own code on update. */
  private assertCodeAvailable(code: string, ownId?: number): void {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownId) {
      throw conflict('EVENT_CODE_TAKEN', `Event code "${code}" is already in use`);
    }
  }

  private nowIso(): string {
    return this.clock.now().toISOString();
  }
}
