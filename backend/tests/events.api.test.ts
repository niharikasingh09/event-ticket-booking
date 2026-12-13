import request from 'supertest';
import { buildTestApp, createAdmin, registerUser, bearer, TestContext } from './helpers/testApp';
import { createEvent, eventPayload } from './helpers/factories';

let ctx: TestContext;
let admin: string;
let member: string;

beforeEach(async () => {
  ctx = buildTestApp();
  admin = (await createAdmin(ctx.app, ctx.db)).token;
  member = (await registerUser(ctx.app)).token;
});

describe('authentication and authorisation', () => {
  it.each([
    ['get', '/api/events'],
    ['get', '/api/events/search'],
    ['get', '/api/events/1'],
    ['post', '/api/events'],
    ['put', '/api/events/1'],
    ['delete', '/api/events/1'],
    ['post', '/api/events/1/add-seats'],
  ] as const)('%s %s requires a token', async (method, url) => {
    const res = await request(ctx.app)[method](url);

    expect(res.status).toBe(401);
  });

  it.each([
    ['post', '/api/events', eventPayload()],
    ['put', '/api/events/1', { name: 'x' }],
    ['delete', '/api/events/1', undefined],
    ['post', '/api/events/1/add-seats', { seats: 5 }],
  ] as const)('%s %s is admin-only', async (method, url, body) => {
    const res = await request(ctx.app)[method](url).set(bearer(member)).send(body);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ADMIN_ONLY');
  });
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const res = await request(ctx.app).post('/api/events').set(bearer(admin)).send(eventPayload());

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      code: 'ROCK-2030',
      name: 'Rock Night',
      venue: 'City Arena',
      category: 'concert',
      startsAt: '2030-06-01T18:00:00.000Z',
      price: 49.99,
      seatsAvailable: 100,
    });
  });

  it('normalises the category to lower case and the date to UTC ISO', async () => {
    const res = await request(ctx.app)
      .post('/api/events')
      .set(bearer(admin))
      .send(eventPayload({ category: '  Concert ', startsAt: '2030-06-01T23:30:00+05:30' }));

    expect(res.body.category).toBe('concert');
    expect(res.body.startsAt).toBe('2030-06-01T18:00:00.000Z');
  });

  it('rejects a duplicate event code with a clear error', async () => {
    await createEvent(ctx.app, admin, { code: 'DUP-1' });

    const res = await request(ctx.app)
      .post('/api/events')
      .set(bearer(admin))
      .send(eventPayload({ code: 'dup-1' }));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
    expect(res.body.error.message).toMatch(/code/i);
  });

  it.each([
    ['missing name', { name: '' }, 'name'],
    ['missing code', { code: ' ' }, 'code'],
    ['negative price', { price: -1 }, 'price'],
    ['price with sub-cent precision', { price: 10.005 }, 'price'],
    ['fractional seats', { seatsAvailable: 2.5 }, 'seatsAvailable'],
    ['negative seats', { seatsAvailable: -1 }, 'seatsAvailable'],
    ['invalid date', { startsAt: 'next friday' }, 'startsAt'],
  ])('rejects %s', async (_label, override, field) => {
    const res = await request(ctx.app)
      .post('/api/events')
      .set(bearer(admin))
      .send(eventPayload(override));

    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    );
  });
});

describe('GET /api/events', () => {
  it('lists upcoming events soonest first for any logged-in user', async () => {
    await createEvent(ctx.app, admin, { code: 'B', startsAt: '2030-08-01T18:00:00.000Z' });
    await createEvent(ctx.app, admin, { code: 'A', startsAt: '2030-02-01T18:00:00.000Z' });

    const res = await request(ctx.app).get('/api/events').set(bearer(member));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['A', 'B']);
  });

  it('leaves out events that have already started', async () => {
    await createEvent(ctx.app, admin, { code: 'PAST', startsAt: '2029-12-01T18:00:00.000Z' });
    await createEvent(ctx.app, admin, { code: 'NEXT' });

    const res = await request(ctx.app).get('/api/events').set(bearer(member));

    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['NEXT']);
  });

  it('still lists sold-out events so the UI can show them', async () => {
    await createEvent(ctx.app, admin, { code: 'FULL', seatsAvailable: 0 });

    const res = await request(ctx.app).get('/api/events').set(bearer(member));

    expect(res.body).toHaveLength(1);
    expect(res.body[0].seatsAvailable).toBe(0);
  });
});

describe('PUT /api/events/:id', () => {
  it('updates the supplied fields and keeps the rest', async () => {
    const event = await createEvent(ctx.app, admin);

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(admin))
      .send({ name: 'Rock Night II', price: 59 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, name: 'Rock Night II', price: 59, venue: event.venue });
  });

  it('allows an event to be saved with its own code', async () => {
    const event = await createEvent(ctx.app, admin, { code: 'SAME' });

    const res = await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(admin))
      .send({ code: 'SAME', venue: 'New Hall' });

    expect(res.status).toBe(200);
  });

  it('rejects a code that belongs to another event', async () => {
    await createEvent(ctx.app, admin, { code: 'TAKEN' });
    const other = await createEvent(ctx.app, admin, { code: 'OTHER' });

    const res = await request(ctx.app)
      .put(`/api/events/${other.id}`)
      .set(bearer(admin))
      .send({ code: 'TAKEN' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(ctx.app).put('/api/events/9999').set(bearer(admin)).send({ name: 'x' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('rejects an empty update and a non-numeric id', async () => {
    const event = await createEvent(ctx.app, admin);

    const empty = await request(ctx.app).put(`/api/events/${event.id}`).set(bearer(admin)).send({});
    const badId = await request(ctx.app).put('/api/events/abc').set(bearer(admin)).send({ name: 'x' });

    expect(empty.status).toBe(400);
    expect(badId.status).toBe(400);
  });
});

describe('DELETE /api/events/:id', () => {
  it('removes the event', async () => {
    const event = await createEvent(ctx.app, admin);

    const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(admin));
    const list = await request(ctx.app).get('/api/events').set(bearer(member));

    expect(res.status).toBe(204);
    expect(list.body).toHaveLength(0);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(ctx.app).delete('/api/events/9999').set(bearer(admin));

    expect(res.status).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('adds seats to the event', async () => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 10 });

    const res = await request(ctx.app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(bearer(admin))
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it.each([[0], [-5], [2.5], ['ten'], [null]])('rejects seats = %p', async (seats) => {
    const event = await createEvent(ctx.app, admin, { seatsAvailable: 10 });

    const res = await request(ctx.app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(bearer(admin))
      .send({ seats });

    expect(res.status).toBe(400);
    const after = await request(ctx.app).get('/api/events').set(bearer(admin));
    expect(after.body[0].seatsAvailable).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(ctx.app)
      .post('/api/events/9999/add-seats')
      .set(bearer(admin))
      .send({ seats: 5 });

    expect(res.status).toBe(404);
  });
});

describe('GET /api/events/:id', () => {
  it('returns a single event to any signed-in user', async () => {
    const created = await createEvent(ctx.app, admin, { code: 'ONE-1' });

    const res = await request(ctx.app).get(`/api/events/${created.id}`).set(bearer(member));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.id, code: 'ONE-1' });
  });

  it('returns 404 EVENT_NOT_FOUND for an unknown id', async () => {
    const res = await request(ctx.app).get('/api/events/9999').set(bearer(member));

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('rejects an id that is not a positive whole number', async () => {
    const res = await request(ctx.app).get('/api/events/abc').set(bearer(member));

    expect(res.status).toBe(400);
  });
});
