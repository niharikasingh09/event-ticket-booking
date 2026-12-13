import { openDatabase } from '../src/db/database';
import { BcryptPasswordHasher } from '../src/auth/passwordHasher';
import { SqliteEventRepository } from '../src/repositories/eventRepository';
import { SqliteUserRepository } from '../src/repositories/userRepository';
import { seedDemoData } from '../src/seed/seedDemoData';
import { FixedClock, NOW } from './helpers/testApp';

function setup() {
  const db = openDatabase(':memory:');
  const users = new SqliteUserRepository(db);
  const events = new SqliteEventRepository(db);
  const hasher = new BcryptPasswordHasher(4);
  const clock = new FixedClock(new Date(NOW));
  const seed = () =>
    seedDemoData(
      { users, events, hasher, clock },
      { adminEmail: 'Admin@Example.com', adminPassword: 'Admin123!' },
    );
  return { users, events, hasher, seed };
}

describe('seedDemoData', () => {
  it('creates an admin who can log in, a demo customer and upcoming events', async () => {
    const { users, events, hasher, seed } = setup();

    const result = await seed();

    const admin = users.findByEmail('admin@example.com');
    expect(admin?.role).toBe('admin');
    expect(await hasher.verify('Admin123!', admin!.passwordHash)).toBe(true);
    expect(users.findByEmail('demo@example.com')?.role).toBe('user');
    expect(result.eventsCreated).toBeGreaterThanOrEqual(8);
    expect(events.listUpcoming(NOW)).toHaveLength(result.eventsCreated);
  });

  it('is safe to run repeatedly', async () => {
    const { events, seed } = setup();
    await seed();

    const second = await seed();

    expect(second).toEqual({ adminCreated: false, eventsCreated: 0 });
    expect(events.listUpcoming(NOW).length).toBeGreaterThan(0);
  });

  it('spreads events across categories with differing prices', async () => {
    const { events, seed } = setup();
    await seed();

    const upcoming = events.listUpcoming(NOW);

    expect(new Set(upcoming.map((e) => e.category)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(upcoming.map((e) => e.price)).size).toBeGreaterThan(4);
    expect(upcoming.some((e) => e.seatsAvailable === 0)).toBe(true); // one sold-out example
  });
});
