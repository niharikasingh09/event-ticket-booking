import { openDatabase } from '../src/db/database';

describe('database schema', () => {
  const insertUser = (db: ReturnType<typeof openDatabase>, email: string) =>
    db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, created_at)
         VALUES ('A', ?, 'hash', 'user', '2030-01-01T00:00:00.000Z')`,
      )
      .run(email);

  const insertEvent = (db: ReturnType<typeof openDatabase>, code: string, seats = 10) =>
    db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_available, created_at, updated_at)
         VALUES (?, 'Show', 'Hall', 'concert', '2030-06-01T18:00:00.000Z', 5000, ?, 'now', 'now')`,
      )
      .run(code, seats);

  it('creates the users, events and bookings tables', () => {
    const db = openDatabase(':memory:');
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((row) => (row as { name: string }).name);

    expect(tables).toEqual(expect.arrayContaining(['users', 'events', 'bookings']));
  });

  it('treats emails as unique regardless of letter case', () => {
    const db = openDatabase(':memory:');
    insertUser(db, 'Jane@Example.com');

    expect(() => insertUser(db, 'jane@example.com')).toThrow(/UNIQUE/);
  });

  it('treats event codes as unique regardless of letter case', () => {
    const db = openDatabase(':memory:');
    insertEvent(db, 'ROCK-1');

    expect(() => insertEvent(db, 'rock-1')).toThrow(/UNIQUE/);
  });

  it('never allows negative seats', () => {
    const db = openDatabase(':memory:');

    expect(() => insertEvent(db, 'ROCK-2', -1)).toThrow(/CHECK/);
  });

  it('enforces foreign keys on bookings', () => {
    const db = openDatabase(':memory:');

    expect(() =>
      db
        .prepare(
          `INSERT INTO bookings (user_id, event_id, tickets, total_price_cents, booked_at, status)
           VALUES (999, 999, 1, 100, 'now', 'confirmed')`,
        )
        .run(),
    ).toThrow(/FOREIGN KEY/);
  });
});
