import type { PasswordHasher } from '../auth/passwordHasher';
import type { Clock } from '../clock';
import type { EventRepository } from '../repositories/eventRepository';
import type { UserRepository } from '../repositories/userRepository';
import { DEMO_EVENTS, istStart } from './demoEvents';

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

export const DEMO_USER = { name: 'Aarav Mehta', email: 'demo@example.com', password: 'Password123' };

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
    { name: 'Priya Nair (Admin)', email: adminEmail, password: adminPassword, role: 'admin' },
  );
  await createUserIfMissing(users, hasher, nowIso, { ...DEMO_USER, role: 'user' });

  let eventsCreated = 0;
  for (const { inDays, istHour, istMinute, ...fields } of DEMO_EVENTS) {
    if (events.findByCode(fields.code)) continue;
    events.insert({ ...fields, startsAt: istStart(now, { inDays, istHour, istMinute }) }, nowIso);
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
