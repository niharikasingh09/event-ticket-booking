import { openDatabase } from '../src/db/database';
import { EventService } from '../src/services/eventService';
import { SqliteEventRepository } from '../src/repositories/eventRepository';
import { SqliteBookingRepository } from '../src/repositories/bookingRepository';
import { FixedClock, NOW } from './helpers/testApp';
import { eventPayload } from './helpers/factories';

function buildService() {
  const db = openDatabase(':memory:');
  const clock = new FixedClock(new Date(NOW));
  const service = new EventService(new SqliteEventRepository(db), new SqliteBookingRepository(db), clock);
  return { service, clock };
}

describe('EventService', () => {
  it('stores the price in cents but exposes it as a decimal amount', () => {
    const { service } = buildService();

    const event = service.create(eventPayload({ price: 19.99 }) as never);

    expect(event.price).toBe(19.99);
  });

  it('rejects a duplicate code regardless of letter case', () => {
    const { service } = buildService();
    service.create(eventPayload({ code: 'JAZZ-1' }) as never);

    expect(() => service.create(eventPayload({ code: 'jazz-1' }) as never)).toThrow(
      expect.objectContaining({ status: 409, code: 'EVENT_CODE_TAKEN' }),
    );
  });

  it('lets an event keep its own code when it is updated', () => {
    const { service } = buildService();
    const event = service.create(eventPayload({ code: 'JAZZ-1' }) as never);

    const updated = service.update(event.id, { code: 'JAZZ-1', name: 'Renamed' });

    expect(updated.name).toBe('Renamed');
  });

  it('refuses to move an event onto another event\'s code', () => {
    const { service } = buildService();
    service.create(eventPayload({ code: 'A' }) as never);
    const b = service.create(eventPayload({ code: 'B' }) as never);

    expect(() => service.update(b.id, { code: 'a' })).toThrow(
      expect.objectContaining({ status: 409, code: 'EVENT_CODE_TAKEN' }),
    );
  });

  it('lists only events that have not started yet, soonest first', () => {
    const { service, clock } = buildService();
    service.create(eventPayload({ code: 'LATE', startsAt: '2030-09-01T18:00:00.000Z' }) as never);
    service.create(eventPayload({ code: 'SOON', startsAt: '2030-03-01T18:00:00.000Z' }) as never);
    service.create(eventPayload({ code: 'GONE', startsAt: '2029-12-31T18:00:00.000Z' }) as never);

    expect(service.listUpcoming().map((e) => e.code)).toEqual(['SOON', 'LATE']);

    clock.set('2030-06-01T00:00:00.000Z');
    expect(service.listUpcoming().map((e) => e.code)).toEqual(['LATE']);
  });

  it('reports a missing event with 404', () => {
    const { service } = buildService();

    expect(() => service.getById(999)).toThrow(
      expect.objectContaining({ status: 404, code: 'EVENT_NOT_FOUND' }),
    );
  });

  it('adds seats on top of the current availability', () => {
    const { service } = buildService();
    const event = service.create(eventPayload({ seatsAvailable: 10 }) as never);

    expect(service.addSeats(event.id, 5).seatsAvailable).toBe(15);
  });
});
