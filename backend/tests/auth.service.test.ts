import { openDatabase } from '../src/db/database';
import { AuthService } from '../src/services/authService';
import { SqliteUserRepository } from '../src/repositories/userRepository';
import { BcryptPasswordHasher } from '../src/auth/passwordHasher';
import { JwtTokenService } from '../src/auth/tokenService';
import { FixedClock, NOW } from './helpers/testApp';

function buildService() {
  const db = openDatabase(':memory:');
  const tokens = new JwtTokenService('unit-secret', '1h');
  const service = new AuthService(
    new SqliteUserRepository(db),
    new BcryptPasswordHasher(4),
    tokens,
    new FixedClock(new Date(NOW)),
  );
  return { db, service, tokens };
}

const input = { name: 'Jane Doe', email: 'jane@example.com', password: 'Password123' };

describe('AuthService.register', () => {
  it('creates a regular user and never stores the plain password', async () => {
    const { db, service } = buildService();

    const { user } = await service.register(input);

    expect(user).toMatchObject({ name: 'Jane Doe', email: 'jane@example.com', role: 'user' });
    expect(user).not.toHaveProperty('passwordHash');
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as {
      password_hash: string;
    };
    expect(row.password_hash).not.toContain('Password123');
  });

  it('returns a token identifying the new user', async () => {
    const { service, tokens } = buildService();

    const { user, token } = await service.register(input);

    expect(tokens.verify(token)).toEqual({ userId: user.id, role: 'user' });
  });

  it('normalises the email address', async () => {
    const { service } = buildService();

    const { user } = await service.register({ ...input, email: '  Jane@Example.COM ' });

    expect(user.email).toBe('jane@example.com');
  });

  it('rejects an email that is already registered, ignoring case', async () => {
    const { service } = buildService();
    await service.register(input);

    await expect(service.register({ ...input, email: 'JANE@example.com' })).rejects.toMatchObject({
      status: 409,
      code: 'EMAIL_TAKEN',
    });
  });
});

describe('AuthService.login', () => {
  it('returns a token for valid credentials', async () => {
    const { service, tokens } = buildService();
    const { user } = await service.register(input);

    const result = await service.login({ email: 'JANE@example.com', password: 'Password123' });

    expect(result.user.id).toBe(user.id);
    expect(tokens.verify(result.token).userId).toBe(user.id);
  });

  it('rejects a wrong password', async () => {
    const { service } = buildService();
    await service.register(input);

    await expect(
      service.login({ email: input.email, password: 'WrongPassword1' }),
    ).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
  });

  it('gives the same error for an unknown email so accounts cannot be enumerated', async () => {
    const { service } = buildService();

    await expect(
      service.login({ email: 'nobody@example.com', password: 'Password123' }),
    ).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
  });
});

describe('JwtTokenService', () => {
  it('rejects a token signed with a different secret', () => {
    const issuer = new JwtTokenService('one', '1h');
    const verifier = new JwtTokenService('two', '1h');

    expect(() => verifier.verify(issuer.issue({ userId: 1, role: 'user' }))).toThrow();
  });
});
