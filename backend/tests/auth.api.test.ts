import request from 'supertest';
import { buildTestApp, registerUser, bearer, TestContext } from './helpers/testApp';
import { JwtTokenService } from '../src/auth/tokenService';

let ctx: TestContext;
beforeEach(() => {
  ctx = buildTestApp();
});

describe('POST /api/auth/register', () => {
  const valid = { name: 'Jane Doe', email: 'jane@example.com', password: 'Password123' };

  it('registers a user and returns a token', async () => {
    const res = await request(ctx.app).post('/api/auth/register').send(valid);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Jane Doe', email: 'jane@example.com', role: 'user' });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  it('does not let a caller choose their own role', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...valid, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it.each([
    ['missing name', { ...valid, name: '' }, 'name'],
    ['invalid email', { ...valid, email: 'not-an-email' }, 'email'],
    ['short password', { ...valid, password: 'short' }, 'password'],
  ])('rejects %s with a field-level error', async (_label, body, field) => {
    const res = await request(ctx.app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    );
  });

  it('rejects a duplicate email with 409', async () => {
    await request(ctx.app).post('/api/auth/register').send(valid);

    const res = await request(ctx.app).post('/api/auth/register').send(valid);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('answers malformed JSON with 400 rather than a server error', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with valid credentials', async () => {
    const { credentials } = await registerUser(ctx.app);

    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(credentials.email);
  });

  it('rejects a wrong password with 401', async () => {
    const { credentials } = await registerUser(ctx.app);

    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: 'nope-nope-nope' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('rejects a request with missing fields with 400', async () => {
    const res = await request(ctx.app).post('/api/auth/login').send({ email: 'a@b.com' });

    expect(res.status).toBe(400);
  });
});

describe('authentication middleware (GET /api/auth/me)', () => {
  it('returns the current user for a valid token', async () => {
    const { token, user } = await registerUser(ctx.app);

    const res = await request(ctx.app).get('/api/auth/me').set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it('rejects a request with no token', async () => {
    const res = await request(ctx.app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects a malformed token', async () => {
    const res = await request(ctx.app).get('/api/auth/me').set(bearer('garbage.token.value'));

    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    const { user } = await registerUser(ctx.app);
    const expired = new JwtTokenService('test-secret', '-1s').issue({ userId: user.id, role: 'user' });

    const res = await request(ctx.app).get('/api/auth/me').set(bearer(expired));

    expect(res.status).toBe(401);
  });

  it('rejects a token for a user that no longer exists', async () => {
    const { token, user } = await registerUser(ctx.app);
    ctx.db.prepare('DELETE FROM users WHERE id = ?').run(user.id);

    const res = await request(ctx.app).get('/api/auth/me').set(bearer(token));

    expect(res.status).toBe(401);
  });
});
