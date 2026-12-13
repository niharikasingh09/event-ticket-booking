import { openDatabase } from '../src/db/database';
import { SqliteTransactor } from '../src/db/transactor';
import { SqliteEventRepository } from '../src/repositories/eventRepository';
import { SqliteBookingRepository, BookingRepository } from '../src/repositories/bookingRepository';
import { SqliteUserRepository } from '../src/repositories/userRepository';
import { BookingService } from '../src/services/bookingService';
import { FixedClock, NOW } from './helpers/testApp';
import { eventPayload } from './helpers/factories';

function setup(wrapBookings?: (real: BookingRepository) => BookingRepository) {
  const db = openDatabase(':memory:');
  const clock = new FixedClock(new Date(NOW));
  const events = new SqliteEventRepository(db);
  const realBookings = new SqliteBookingRepository(db);
  const service = new BookingService(
    wrapBookings ? wrapBookings(realBookings) : realBookings,
    events,
    new SqliteTransactor(db),
    clock,
  );
  const user = new SqliteUserRepository(db).create({
    name: 'U', email: 'u@example.com', passwordHash: 'x', role: 'user', createdAt: NOW,
  });
  const event = events.insert(eventPayload({ seatsAvailable: 5 }) as never, NOW);
  return { db, service, events, user, event };
}

describe('BookingService transactional integrity', () => {
  it('rolls back the seat reduction if the booking record cannot be saved', () => {
    const { service, events, user, event } = setup((real) => ({
      ...real,
      insert: () => {
        throw new Error('disk full');
      },
      findById: real.findById.bind(real),
      listByUser: real.listByUser.bind(real),
      markCancelled: real.markCancelled.bind(real),
      countConfirmedForEvent: real.countConfirmedForEvent.bind(real),
    }));

    expect(() => service.book(user.id, event.id, 2)).toThrow('disk full');

    expect(events.findById(event.id)?.seatsAvailable).toBe(5);
  });

  it('rolls back the cancellation if seats cannot be returned', () => {
    const { service, db, user, event } = setup();
    const booking = service.book(user.id, event.id, 2);
    db.exec(`CREATE TRIGGER block_restock BEFORE UPDATE OF seats_available ON events
             BEGIN SELECT RAISE(ABORT, 'restock blocked'); END;`);

    expect(() => service.cancel(user.id, booking.id)).toThrow('restock blocked');

    expect(service.listForUser(user.id)[0].status).toBe('confirmed');
  });

  it('accepts only whole numbers of at least one as a ticket count', () => {
    const { service, user, event } = setup();

    for (const bad of [0, -2, 1.2, NaN, Infinity, '3', undefined, null]) {
      expect(() => service.book(user.id, event.id, bad)).toThrow(
        expect.objectContaining({ status: 400, code: 'INVALID_TICKET_COUNT' }),
      );
    }
  });
});
