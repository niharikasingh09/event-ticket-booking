import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../../src/app';
import { openDatabase, Db } from '../../src/db/database';
import type { Clock } from '../../src/clock';
import type { AppConfig } from '../../src/config';

/** A clock tests can move around to make "past/future" rules deterministic. */
export class FixedClock implements Clock {
  constructor(private current: Date) {}
  now(): Date {
    return new Date(this.current);
  }
  set(date: Date | string): void {
    this.current = new Date(date);
  }
}

export const NOW = '2030-01-01T10:00:00.000Z';

export const testConfig: AppConfig = {
  port: 0,
  databasePath: ':memory:',
  jwtSecret: 'test-secret',
  jwtExpiresIn: '1h',
  bcryptRounds: 4, // keep hashing fast in tests
  corsOrigin: '*',
};

export interface TestContext {
  app: Express;
  db: Db;
  clock: FixedClock;
}

export function buildTestApp(): TestContext {
  const db = openDatabase(':memory:');
  const clock = new FixedClock(new Date(NOW));
  const app = createApp({ db, clock, config: testConfig });
  return { app, db, clock };
}

let counter = 0;

/** Registers a fresh user and returns their token and profile. */
export async function registerUser(
  app: Express,
  overrides: Partial<{ name: string; email: string; password: string }> = {},
) {
  counter += 1;
  const body = {
    name: 'Test User',
    email: `user${counter}@example.com`,
    password: 'Password123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(body);
  return { token: res.body.token as string, user: res.body.user, credentials: body, res };
}

/** Registers a user, promotes them to admin in the DB, and logs in again so the token carries the role. */
export async function createAdmin(app: Express, db: Db) {
  const { credentials } = await registerUser(app);
  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(credentials.email);
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: credentials.email, password: credentials.password });
  return { token: res.body.token as string, user: res.body.user };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
