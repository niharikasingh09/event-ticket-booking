/** CLI entry point: `npm run seed` populates the configured database with demo data. */
import 'dotenv/config';
import { BcryptPasswordHasher } from '../auth/passwordHasher';
import { systemClock } from '../clock';
import { loadConfig } from '../config';
import { openDatabase } from '../db/database';
import { SqliteEventRepository } from '../repositories/eventRepository';
import { SqliteUserRepository } from '../repositories/userRepository';
import { DEMO_USER, seedDemoData } from './seedDemoData';

async function main() {
  const config = loadConfig();
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin123!';

  const db = openDatabase(config.databasePath);
  const result = await seedDemoData(
    {
      users: new SqliteUserRepository(db),
      events: new SqliteEventRepository(db),
      hasher: new BcryptPasswordHasher(config.bcryptRounds),
      clock: systemClock,
    },
    { adminEmail, adminPassword },
  );
  db.close();

  console.log(`Seeded ${result.eventsCreated} new event(s). Admin account ${result.adminCreated ? 'created' : 'already existed'}.`);
  console.log(`  Admin:    ${adminEmail} / ${adminPassword}`);
  console.log(`  Customer: ${DEMO_USER.email} / ${DEMO_USER.password}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
