import type { Db } from './database';

/** Runs a unit of work atomically: either every change inside it is saved, or none are. */
export interface Transactor {
  run<T>(work: () => T): T;
}

export class SqliteTransactor implements Transactor {
  constructor(private readonly db: Db) {}

  run<T>(work: () => T): T {
    // better-sqlite3 rolls back automatically if `work` throws.
    return this.db.transaction(work)();
  }
}
