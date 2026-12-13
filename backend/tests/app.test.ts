import request from 'supertest';
import { buildTestApp, TestContext } from './helpers/testApp';

let ctx: TestContext;
beforeEach(() => {
  ctx = buildTestApp();
});

describe('application shell', () => {
  it('answers a health check without authentication', async () => {
    const res = await request(ctx.app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(ctx.app).get('/api/nope');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
  });

  it('hides internal details when something unexpected fails', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    ctx.db.close(); // every query now throws, simulating an infrastructure failure

    const res = await request(ctx.app).post('/api/auth/login').send({ email: 'a@b.co', password: 'x' });

    expect(res.status).toBe(500);
    expect(res.body.error).toEqual({ code: 'INTERNAL_ERROR', message: 'Something went wrong' });
    spy.mockRestore();
  });
});
