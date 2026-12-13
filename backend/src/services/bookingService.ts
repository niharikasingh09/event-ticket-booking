import type { Clock } from '../clock';
import type { Transactor } from '../db/transactor';
import type { Booking, BookingView } from '../domain/booking';
import { badRequest, conflict, forbidden, notFound } from '../errors';
import type { BookingRepository } from '../repositories/bookingRepository';
import { toCents } from '../domain/money';
import type { EventRepository } from '../repositories/eventRepository';

/** Booking and cancellation rules. Each public method is one atomic unit of work. */
export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly transactor: Transactor,
    private readonly clock: Clock,
  ) {}

  /**
   * Books `tickets` seats for `userId`.
   * `tickets` is deliberately `unknown`: it comes straight from a request body and is validated here.
   */
  book(userId: number, eventId: number, tickets: unknown): BookingView {
    const count = this.parseTicketCount(tickets);

    return this.transactor.run(() => {
      const event = this.events.findById(eventId);
      if (!event) throw notFound('EVENT_NOT_FOUND', `Event ${eventId} does not exist`);
      if (this.hasStarted(event.startsAt)) {
        throw conflict('EVENT_STARTED', 'This event has already started and can no longer be booked');
      }

      if (!this.events.reserveSeats(eventId, count, this.nowIso())) {
        throw conflict(
          'INSUFFICIENT_SEATS',
          event.seatsAvailable === 0
            ? 'This event is sold out'
            : `Only ${event.seatsAvailable} seat(s) left, but ${count} requested`,
        );
      }

      // Price is captured now so later price changes never alter what the customer paid.
      const booking = this.bookings.insert({
        userId,
        eventId,
        tickets: count,
        totalPriceCents: toCents(event.price) * count,
        bookedAt: this.nowIso(),
      });
      return this.toView(booking);
    });
  }

  listForUser(userId: number): BookingView[] {
    return this.bookings.listByUser(userId).map((booking) => this.toView(booking));
  }

  cancel(userId: number, bookingId: number): BookingView {
    return this.transactor.run(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw notFound('BOOKING_NOT_FOUND', `Booking ${bookingId} does not exist`);
      if (booking.userId !== userId) {
        throw forbidden('NOT_BOOKING_OWNER', 'You can only cancel your own bookings');
      }
      if (booking.status === 'cancelled') {
        throw conflict('ALREADY_CANCELLED', 'This booking has already been cancelled');
      }
      if (this.hasStarted(booking.startsAt)) {
        throw conflict('EVENT_STARTED', 'The event has already started, so this booking can no longer be cancelled');
      }

      this.bookings.markCancelled(bookingId, this.nowIso());
      this.events.addSeats(booking.eventId, booking.tickets, this.nowIso());
      return this.toView(this.bookings.findById(bookingId) as Booking);
    });
  }

  private parseTicketCount(value: unknown): number {
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1) {
      throw badRequest('INVALID_TICKET_COUNT', 'Tickets must be a whole number of at least 1');
    }
    return value;
  }

  private toView(booking: Booking): BookingView {
    return {
      ...booking,
      cancellable: booking.status === 'confirmed' && !this.hasStarted(booking.startsAt),
    };
  }

  private hasStarted(startsAtIso: string): boolean {
    return new Date(startsAtIso).getTime() <= this.clock.now().getTime();
  }

  private nowIso(): string {
    return this.clock.now().toISOString();
  }
}

