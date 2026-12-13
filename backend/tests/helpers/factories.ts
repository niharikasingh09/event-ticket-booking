import request from 'supertest';
import type { Express } from 'express';
import { bearer } from './testApp';

/** A valid event payload; the default start is well after the test clock (2030-01-01). */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    code: 'ROCK-2030',
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    startsAt: '2030-06-01T18:00:00.000Z',
    price: 49.99,
    seatsAvailable: 100,
    ...overrides,
  };
}

let sequence = 0;

/** Creates an event through the API as an admin; each call gets a unique code unless one is given. */
export async function createEvent(
  app: Express,
  adminToken: string,
  overrides: Record<string, unknown> = {},
) {
  sequence += 1;
  const res = await request(app)
    .post('/api/events')
    .set(bearer(adminToken))
    .send(eventPayload({ code: `EVT-${sequence}`, ...overrides }));
  if (res.status !== 201) {
    throw new Error(`createEvent failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body as {
    id: number;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    seatsAvailable: number;
  };
}
