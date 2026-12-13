export interface AppConfig {
  port: number;
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  bcryptRounds: number;
  corsOrigin: string;
}

const DEV_SECRET = 'dev-only-secret-change-me';

/** Builds the runtime configuration from environment variables (injected for testability). */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = env.PORT === undefined ? 4000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 0) {
    throw new Error(`PORT must be a non-negative integer, received "${env.PORT}"`);
  }

  if (env.NODE_ENV === 'production' && !env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set when NODE_ENV=production');
  }

  return {
    port,
    databasePath: env.DATABASE_PATH ?? './data/tickets.db',
    jwtSecret: env.JWT_SECRET ?? DEV_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '2h',
    bcryptRounds: env.BCRYPT_ROUNDS ? Number(env.BCRYPT_ROUNDS) : 10,
    corsOrigin: env.CORS_ORIGIN ?? 'http://localhost:5173',
  };
}
