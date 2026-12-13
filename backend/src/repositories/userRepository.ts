import type { Db } from '../db/database';
import type { Role, User } from '../domain/user';

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface UserRepository {
  create(user: NewUser): User;
  findByEmail(email: string): User | undefined;
  findById(id: number): User | undefined;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
}

const toUser = (row: UserRow): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
  createdAt: row.created_at,
});

export class SqliteUserRepository implements UserRepository {
  constructor(private readonly db: Db) {}

  create(user: NewUser): User {
    const result = this.db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, created_at)
         VALUES (@name, @email, @passwordHash, @role, @createdAt)`,
      )
      .run(user);
    return this.findById(Number(result.lastInsertRowid)) as User;
  }

  findByEmail(email: string): User | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
      | UserRow
      | undefined;
    return row && toUser(row);
  }

  findById(id: number): User | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row && toUser(row);
  }
}
