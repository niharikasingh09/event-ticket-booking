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

  it('uses real Indian cities and rupee-scale prices', async () => {
    const { events, seed } = setup();
    await seed();

    const upcoming = events.listUpcoming(NOW);

    for (const event of upcoming) {
      expect(event.venue).toMatch(/Mumbai|Delhi|Bengaluru|Hyderabad|Chennai|Kolkata|Pune|Jaipur/);
      expect(event.price).toBeGreaterThanOrEqual(100);
      expect(event.price).toBeLessThanOrEqual(10000);
    }
    expect(new Set(upcoming.map((e) => e.venue.split(',').pop()?.trim())).size).toBeGreaterThanOrEqual(5);
  });

  it('schedules events at sensible local times in IST (UTC+5:30)', async () => {
    const { events, seed } = setup();
    await seed();

    for (const event of events.listUpcoming(NOW)) {
      const d = new Date(event.startsAt);
      const istMinutes = (d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % (24 * 60);
      expect(istMinutes).toBeGreaterThanOrEqual(5 * 60); // not before 5 am
      expect(istMinutes).toBeLessThanOrEqual(22 * 60); // not after 10 pm
    }
  });

  it('includes an almost-full event so the "few left" state is visible', async () => {
    const { events, seed } = setup();
    await seed();

    const low = events.listUpcoming(NOW).filter((e) => e.seatsAvailable > 0 && e.seatsAvailable <= 10);

    expect(low.length).toBeGreaterThanOrEqual(1);
  });
});
