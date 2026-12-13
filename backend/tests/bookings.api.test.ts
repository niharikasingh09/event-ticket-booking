import request from 'supertest';
import { buildTestApp, createAdmin, registerUser, bearer, TestContext } from './helpers/testApp';
import { createEvent } from './helpers/factories';

let ctx: TestContext;
let admin: string;
let alice: string;
let bob: string;

const book = (token: string, eventId: number, body: unknown = { tickets: 1 }) =>
  request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(token)).send(body as object);

const cancel = (token: string, bookingId: number) =>
  request(ctx.app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

const seatsLeft = async (eventId: number) => {
  const res = await request(ctx.app).get('/api/events').set(bearer(admin));
  return res.body.find((e: { id: number }) => e.id === eventId)?.seatsAvailable as number;
};

const bookingCount = () =>
  (ctx.db.prepare('SELECT COUNT(*) AS n FROM bookings').get() as { n: number }).n;

beforeEach(async () => {
  ctx = buildTestApp();
  admin = (await createAdmin(ctx.app, ctx.db)).token;
  alice = (await registerUser(ctx.app)).token;
  bob = (await registerUser(ctx.app)).token;
});

describe('POST /api/events/:id/book', () => {
  it('creates a confirmed booking record and reduces the seats', async () => {
    const event = await createEvent(ctx.app, admin, { price: 49.99, seatsAvailable: 10 });

    const res = await book(alice, event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      userId: expect.any(Number),
      eventId: event.id,
      tickets: 2,
      totalPrice: 99.98,
      status: 'confirmed',
      bookedAt: '2030-01-01T10:00:00.000Z',
    });
    expect(await seatsLeft(event.id)).toBe(8);
  });

  it('computes the total without floating point drift', async () => {
    const event = await createEvent(ctx.app, admin, { price: 19.99 });

    const res = await book(alice, event.id, { tickets: 3 });

    expect(res.body.totalPrice).toBe(59.97);
  });

  it('keeps the price paid even if the event price changes later', async () => {
    const event = await createEvent(ctx.app, admin, { price: 20 });
    const { body: booking } = await book(alice, event.id, { tickets: 2 });

    await request(ctx.app).put(`/api/events/${event.id}`).set(bearer(admin)).send({ price: 99 });
    const list = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));

    expect(booking.totalPrice).toBe(40);
    expect(list.body[0].totalPrice).toBe(40);
  });

  it('allows booking exactly the remaining seats, leaving none', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 4 });

    const res = await book(alice, event.id, { tickets: 4 });

    expect(res.status).toBe(201);
    expect(await seatsLeft(event.id)).toBe(0);
  });

  it('rejects more tickets than seats available and leaves seats unchanged', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 3 });

    const res = await book(alice, event.id, { tickets: 4 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
    expect(res.body.error.message).toMatch(/3/);
    expect(await seatsLeft(event.id)).toBe(3);
    expect(bookingCount()).toBe(0);
  });

  it('rejects any booking for a sold-out event', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 0 });

    const res = await book(alice, event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
  });

  it.each([[0], [-1], [1.5], ['2'], [null], [undefined], [Number.MAX_SAFE_INTEGER + 2]])(
    'rejects an invalid ticket count (%p) and leaves seats unchanged',
    async (tickets) => {
      const event = await createEvent(ctx.app, admin, { seatsAvailable: 10 });

      const res = await book(alice, event.id, { tickets });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_TICKET_COUNT');
      expect(await seatsLeft(event.id)).toBe(10);
      expect(bookingCount()).toBe(0);
    },
  );

  it('rejects a booking with no body', async () => {
    const event = await createEvent(ctx.app, admin);

    const res = await request(ctx.app).post(`/api/events/${event.id}/book`).set(bearer(alice));

    expect(res.status).toBe(400);
  });

  it('rejects booking an event that has already started', async () => {
    const event = await createEvent(ctx.app, admin, { startsAt: '2029-12-31T18:00:00.000Z' });

    const res = await book(alice, event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsLeft(event.id)).toBeUndefined(); // no longer listed as upcoming
    expect(bookingCount()).toBe(0);
  });

  it('rejects booking at the exact start time but accepts it a moment earlier', async () => {
    const event = await createEvent(ctx.app, admin, { startsAt: '2030-06-01T18:00:00.000Z' });

    ctx.clock.set('2030-06-01T17:59:59.999Z');
    expect((await book(alice, event.id)).status).toBe(201);

    ctx.clock.set('2030-06-01T18:00:00.000Z');
    const res = await book(alice, event.id);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 404 for an unknown event and 400 for a malformed id', async () => {
    expect((await book(alice, 9999)).status).toBe(404);
    expect((await book(alice, 'abc' as unknown as number)).status).toBe(400);
  });

  it('requires authentication', async () => {
    const event = await createEvent(ctx.app, admin);

    const res = await request(ctx.app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });

  it('shares the remaining seats fairly between users', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 5 });

    expect((await book(alice, event.id, { tickets: 3 })).status).toBe(201);
    expect((await book(bob, event.id, { tickets: 3 })).status).toBe(409);
    expect((await book(bob, event.id, { tickets: 2 })).status).toBe(201);
    expect(await seatsLeft(event.id)).toBe(0);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns an empty list for a user with no bookings', async () => {
    const res = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('lists only the caller\'s bookings with event details, newest first', async () => {
    const first = await createEvent(ctx.app, admin, { name: 'First Show' });
    const second = await createEvent(ctx.app, admin, { name: 'Second Show', venue: 'Hall 2' });
    await book(alice, first.id, { tickets: 1 });
    ctx.clock.set('2030-01-02T10:00:00.000Z');
    await book(alice, second.id, { tickets: 2 });
    await book(bob, first.id, { tickets: 5 });

    const res = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toMatchObject({
      eventId: second.id,
      eventName: 'Second Show',
      eventCode: second.code,
      eventCategory: 'concert',
      venue: 'Hall 2',
      startsAt: second.startsAt,
      tickets: 2,
      status: 'confirmed',
    });
    expect(res.body[1].eventName).toBe('First Show');
  });

  it('marks only confirmed bookings for future events as cancellable', async () => {
    const event = await createEvent(ctx.app, admin, { startsAt: '2030-06-01T18:00:00.000Z' });
    const { body: kept } = await book(alice, event.id);
    const { body: dropped } = await book(alice, event.id);
    await cancel(alice, dropped.id);

    let list = (await request(ctx.app).get('/api/bookings/me').set(bearer(alice))).body;
    expect(list.find((b: { id: number }) => b.id === kept.id).cancellable).toBe(true);
    expect(list.find((b: { id: number }) => b.id === dropped.id).cancellable).toBe(false);

    ctx.clock.set('2030-06-01T18:00:00.000Z');
    list = (await request(ctx.app).get('/api/bookings/me').set(bearer(alice))).body;
    expect(list.every((b: { cancellable: boolean }) => b.cancellable === false)).toBe(true);
  });

  it('requires authentication', async () => {
    expect((await request(ctx.app).get('/api/bookings/me')).status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking and returns its tickets to the event', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 10 });
    const { body: booking } = await book(alice, event.id, { tickets: 4 });
    expect(await seatsLeft(event.id)).toBe(6);
    ctx.clock.set('2030-01-05T09:00:00.000Z');

    const res = await cancel(alice, booking.id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: booking.id,
      status: 'cancelled',
      cancelledAt: '2030-01-05T09:00:00.000Z',
      cancellable: false,
    });
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('refuses to let a different user cancel the booking', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 10 });
    const { body: booking } = await book(alice, event.id, { tickets: 2 });

    const res = await cancel(bob, booking.id);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('NOT_BOOKING_OWNER');
    expect(await seatsLeft(event.id)).toBe(8);
    const list = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
    expect(list.body[0].status).toBe('confirmed');
  });

  it('does not even let an admin cancel someone else\'s booking', async () => {
    const event = await createEvent(ctx.app, admin);
    const { body: booking } = await book(alice, event.id);

    expect((await cancel(admin, booking.id)).status).toBe(403);
  });

  it('cannot cancel the same booking twice and does not return seats twice', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 10 });
    const { body: booking } = await book(alice, event.id, { tickets: 3 });
    await cancel(alice, booking.id);

    const again = await cancel(alice, booking.id);

    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('cannot cancel once the event has started', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 10, startsAt: '2030-06-01T18:00:00.000Z' });
    const { body: booking } = await book(alice, event.id, { tickets: 2 });
    ctx.clock.set('2030-06-01T18:00:00.000Z');

    const res = await cancel(alice, booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    ctx.clock.set('2030-01-01T10:00:00.000Z');
    expect(await seatsLeft(event.id)).toBe(8);
  });

  it('returns 404 for an unknown booking and 400 for a malformed id', async () => {
    expect((await cancel(alice, 9999)).status).toBe(404);
    expect((await request(ctx.app).post('/api/bookings/abc/cancel').set(bearer(alice))).status).toBe(400);
  });

  it('requires authentication', async () => {
    expect((await request(ctx.app).post('/api/bookings/1/cancel')).status).toBe(401);
  });

  it('lets a freed seat be booked by someone else', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 1 });
    const { body: booking } = await book(alice, event.id);
    expect((await book(bob, event.id)).status).toBe(409);

    await cancel(alice, booking.id);

    expect((await book(bob, event.id)).status).toBe(201);
  });
});

describe('DELETE /api/events/:id with bookings', () => {
  it('is blocked while confirmed bookings exist', async () => {
    const event = await createEvent(ctx.app, admin);
    await book(alice, event.id);

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(admin));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_HAS_BOOKINGS');
    expect(await seatsLeft(event.id)).toBeDefined();
  });

  it('succeeds once every booking has been cancelled', async () => {
    const event = await createEvent(ctx.app, admin);
    const { body: booking } = await book(alice, event.id);
    await cancel(alice, booking.id);

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(admin));

    expect(res.status).toBe(204);
  });
});
