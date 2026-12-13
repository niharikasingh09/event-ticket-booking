import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { BcryptPasswordHasher } from './auth/passwordHasher';
import { JwtTokenService } from './auth/tokenService';
import type { Clock } from './clock';
import type { AppConfig } from './config';
import type { Db } from './db/database';
import { authenticate, requireAdmin } from './middleware/authenticate';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { SqliteTransactor } from './db/transactor';
import { SqliteBookingRepository } from './repositories/bookingRepository';
import { SqliteEventRepository } from './repositories/eventRepository';
import { SqliteUserRepository } from './repositories/userRepository';
import { authRoutes } from './routes/authRoutes';
import { bookingRoutes } from './routes/bookingRoutes';
import { eventRoutes } from './routes/eventRoutes';
import { AuthService } from './services/authService';
import { BookingService } from './services/bookingService';
import { EventService } from './services/eventService';

export interface AppDependencies {
  db: Db;
  clock: Clock;
  config: AppConfig;
}

/**
 * Composition root: wires concrete implementations together and returns the Express app.
 * Everything is injected, so tests can supply an in-memory database and a fixed clock.
 */
export function createApp({ db, clock, config }: AppDependencies): Express {
  const tokens = new JwtTokenService(config.jwtSecret, config.jwtExpiresIn);
  const users = new SqliteUserRepository(db);
  const requireLogin = authenticate(tokens, users);
  const authService = new AuthService(users, new BcryptPasswordHasher(config.bcryptRounds), tokens, clock);
  const eventRepository = new SqliteEventRepository(db);
  const bookingRepository = new SqliteBookingRepository(db);
  const eventService = new EventService(eventRepository, bookingRepository, clock);
  const bookingService = new BookingService(
    bookingRepository,
    eventRepository,
    new SqliteTransactor(db),
    clock,
  );

  const app = express();
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', authRoutes(authService, users, requireLogin));
  app.use('/api/events', eventRoutes(eventService, requireLogin, requireAdmin));
  app.use('/api', bookingRoutes(bookingService, requireLogin));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
