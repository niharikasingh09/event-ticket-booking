import type { PasswordHasher } from '../auth/passwordHasher';
import type { Clock } from '../clock';
import type { NewEvent } from '../domain/event';
import type { EventRepository } from '../repositories/eventRepository';
import type { UserRepository } from '../repositories/userRepository';

export interface SeedDependencies {
  users: UserRepository;
  events: EventRepository;
  hasher: PasswordHasher;
  clock: Clock;
}

export interface SeedOptions {
  adminEmail: string;
  adminPassword: string;
}

export interface SeedResult {
  adminCreated: boolean;
  eventsCreated: number;
}

export const DEMO_USER = { name: 'Demo Customer', email: 'demo@example.com', password: 'Password123' };

const DAY_MS = 24 * 60 * 60 * 1000;

/** Demo catalogue; `inDays`/`hour` place each event relative to "now" so it is always upcoming. */
const DEMO_EVENTS: Array<Omit<NewEvent, 'startsAt'> & { inDays: number; hour: number }> = [
  { code: 'DEMO-CON-001', name: 'Neon Nights Live', venue: 'Skyline Arena', category: 'concert', price: 89.5, seatsAvailable: 240, inDays: 6, hour: 20 },
  { code: 'DEMO-CON-002', name: 'Acoustic Evenings', venue: 'The Blue Room', category: 'concert', price: 35, seatsAvailable: 80, inDays: 12, hour: 19 },
  { code: 'DEMO-CNF-001', name: 'DevSummit 2027', venue: 'Grand Convention Centre', category: 'conference', price: 249, seatsAvailable: 500, inDays: 21, hour: 9 },
  { code: 'DEMO-CNF-002', name: 'Product Leaders Forum', venue: 'Harbour Hotel Ballroom', category: 'conference', price: 179, seatsAvailable: 120, inDays: 35, hour: 10 },
  { code: 'DEMO-SPT-001', name: 'City Derby: United vs Rovers', venue: 'Riverside Stadium', category: 'sports', price: 60, seatsAvailable: 1500, inDays: 9, hour: 15 },
  { code: 'DEMO-SPT-002', name: 'Charity Marathon', venue: 'Central Park Gates', category: 'sports', price: 25, seatsAvailable: 0, inDays: 16, hour: 7 },
  { code: 'DEMO-THR-001', name: 'Hamlet', venue: 'Old Vic Theatre', category: 'theatre', price: 55, seatsAvailable: 150, inDays: 4, hour: 19 },
  { code: 'DEMO-THR-002', name: 'The Phantom Comedy Hour', venue: 'Lantern Playhouse', category: 'theatre', price: 28.75, seatsAvailable: 60, inDays: 14, hour: 20 },
  { code: 'DEMO-FST-001', name: 'Sunset Food Festival', venue: 'Pier 9 Grounds', category: 'festival', price: 15, seatsAvailable: 2000, inDays: 28, hour: 12 },
  { code: 'DEMO-WRK-001', name: 'Pottery for Beginners', venue: 'Clay Studio', category: 'workshop', price: 42, seatsAvailable: 12, inDays: 8, hour: 17 },
];

/**
 * Creates an admin account, a demo customer and a varied set of upcoming events.
 * Safe to run more than once: anything that already exists is left untouched.
 */
export async function seedDemoData(
  { users, events, hasher, clock }: SeedDependencies,
  { adminEmail, adminPassword }: SeedOptions,
): Promise<SeedResult> {
  const now = clock.now();
  const nowIso = now.toISOString();

  const adminCreated = await createUserIfMissing(
    users, hasher, nowIso,
    { name: 'Administrator', email: adminEmail, password: adminPassword, role: 'admin' },
  );
  await createUserIfMissing(users, hasher, nowIso, { ...DEMO_USER, role: 'user' });

  let eventsCreated = 0;
  for (const { inDays, hour, ...fields } of DEMO_EVENTS) {
    if (events.findByCode(fields.code)) continue;
    const startsAt = new Date(now.getTime() + inDays * DAY_MS);
    startsAt.setUTCHours(hour, 0, 0, 0);
    events.insert({ ...fields, startsAt: startsAt.toISOString() }, nowIso);
    eventsCreated += 1;
  }

  return { adminCreated, eventsCreated };
}

async function createUserIfMissing(
  users: UserRepository,
  hasher: PasswordHasher,
  nowIso: string,
  { name, email, password, role }: { name: string; email: string; password: string; role: 'user' | 'admin' },
): Promise<boolean> {
  const normalised = email.trim().toLowerCase();
  if (users.findByEmail(normalised)) return false;
  users.create({ name, email: normalised, passwordHash: await hasher.hash(password), role, createdAt: nowIso });
  return true;
}
