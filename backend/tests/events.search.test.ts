import request from 'supertest';
import { buildTestApp, createAdmin, registerUser, bearer, TestContext } from './helpers/testApp';
import { createEvent } from './helpers/factories';

let ctx: TestContext;
let member: string;

/** Codes of the events in a search response, in the order returned. */
const codes = (res: request.Response) => res.body.map((e: { code: string }) => e.code);

async function search(query: Record<string, string>) {
  return request(ctx.app).get('/api/events/search').query(query).set(bearer(member));
}

beforeEach(async () => {
  ctx = buildTestApp();
  const admin = (await createAdmin(ctx.app, ctx.db)).token;
  member = (await registerUser(ctx.app)).token;

  const base = { seatsAvailable: 100 };
  await createEvent(ctx.app, admin, { ...base, code: 'A', name: 'Rock Night', venue: 'City Arena', category: 'concert', startsAt: '2030-03-10T18:00:00.000Z', price: 50 });
  await createEvent(ctx.app, admin, { ...base, code: 'B', name: 'Tech Summit', venue: 'Convention Center', category: 'conference', startsAt: '2030-04-15T09:00:00.000Z', price: 200 });
  await createEvent(ctx.app, admin, { ...base, code: 'C', name: 'Cup Final', venue: 'City Stadium', category: 'sports', startsAt: '2030-05-20T15:00:00.000Z', price: 80 });
  await createEvent(ctx.app, admin, { ...base, code: 'D', name: 'Hamlet', venue: 'Old Theatre', category: 'theatre', startsAt: '2030-05-20T19:00:00.000Z', price: 35 });
  await createEvent(ctx.app, admin, { ...base, code: 'F', name: '100% Fun', venue: 'Fun Park', category: 'festival', startsAt: '2030-07-01T12:00:00.000Z', price: 10 });
  await createEvent(ctx.app, admin, { ...base, code: 'OLD', name: 'Rock Reunion', venue: 'City Arena', category: 'concert', startsAt: '2029-11-01T18:00:00.000Z', price: 50 });
});

describe('GET /api/events/search', () => {
  it('returns every upcoming event, soonest first, when no filters are given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(codes(res)).toEqual(['A', 'B', 'C', 'D', 'F']);
  });

  it('matches a name fragment without regard to case', async () => {
    expect(codes(await search({ name: 'rOCK' }))).toEqual(['A']);
  });

  it('matches a venue fragment', async () => {
    expect(codes(await search({ venue: 'city' }))).toEqual(['A', 'C']);
  });

  it('matches a category exactly, ignoring case', async () => {
    expect(codes(await search({ category: 'SPORTS' }))).toEqual(['C']);
  });

  it('filters by an inclusive date range using whole days', async () => {
    const res = await search({ dateFrom: '2030-04-01', dateTo: '2030-05-20' });

    expect(codes(res)).toEqual(['B', 'C', 'D']);
  });

  it('accepts full ISO timestamps as range boundaries', async () => {
    const res = await search({ dateFrom: '2030-05-20T16:00:00.000Z' });

    expect(codes(res)).toEqual(['D', 'F']);
  });

  it('filters by minimum, maximum and combined price range', async () => {
    expect(codes(await search({ minPrice: '50' }))).toEqual(['A', 'B', 'C']);
    expect(codes(await search({ maxPrice: '50' }))).toEqual(['A', 'D', 'F']);
    expect(codes(await search({ minPrice: '40', maxPrice: '100' }))).toEqual(['A', 'C']);
  });

  it('combines filters with AND', async () => {
    const res = await search({ venue: 'city', maxPrice: '60' });

    expect(codes(res)).toEqual(['A']);
  });

  it('never returns events that already started', async () => {
    const res = await search({ name: 'reunion' });

    expect(res.body).toEqual([]);
  });

  it('treats % and _ in the search text literally', async () => {
    expect(codes(await search({ name: '%' }))).toEqual(['F']);
    expect(codes(await search({ name: '_' }))).toEqual([]);
  });

  it('ignores blank filters sent by a form', async () => {
    const res = await search({ name: '', venue: '  ', minPrice: '' });

    expect(codes(res)).toEqual(['A', 'B', 'C', 'D', 'F']);
  });

  it.each([
    ['non-numeric price', { minPrice: 'abc' }],
    ['negative price', { minPrice: '-5' }],
    ['inverted price range', { minPrice: '100', maxPrice: '50' }],
    ['unparseable date', { dateFrom: 'tomorrow' }],
    ['inverted date range', { dateFrom: '2030-06-01', dateTo: '2030-05-01' }],
  ])('rejects %s with a 400', async (_label, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
