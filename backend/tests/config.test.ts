import { loadConfig } from '../src/config';

describe('loadConfig', () => {
  it('falls back to sensible development defaults', () => {
    const config = loadConfig({});

    expect(config.port).toBe(4000);
    expect(config.databasePath).toBe('./data/tickets.db');
    expect(config.jwtExpiresIn).toBe('2h');
    expect(config.bcryptRounds).toBe(10);
  });

  it('reads values from the environment', () => {
    const config = loadConfig({
      PORT: '8080',
      DATABASE_PATH: '/tmp/x.db',
      JWT_SECRET: 's3cret',
      JWT_EXPIRES_IN: '30m',
      CORS_ORIGIN: 'https://app.example.com',
    });

    expect(config).toMatchObject({
      port: 8080,
      databasePath: '/tmp/x.db',
      jwtSecret: 's3cret',
      jwtExpiresIn: '30m',
      corsOrigin: 'https://app.example.com',
    });
  });

  it('refuses to start in production without a JWT secret', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });

  it('rejects a non-numeric port', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/PORT/);
  });
});
