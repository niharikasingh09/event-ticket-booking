import type { NextFunction, Request, Response } from 'express';
import type { TokenService } from '../auth/tokenService';
import type { Role } from '../domain/user';
import type { UserRepository } from '../repositories/userRepository';
import { forbidden, unauthenticated } from '../errors';

export interface AuthContext {
  userId: number;
  role: Role;
}

/** Reads the identity set by `authenticate`. Only call from routes behind that middleware. */
export const authOf = (res: Response): AuthContext => res.locals.auth as AuthContext;

/**
 * Verifies the bearer token and confirms the account still exists.
 * The role is read from the database (not the token) so demotions apply immediately.
 */
export function authenticate(tokens: TokenService, users: UserRepository) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.header('Authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw unauthenticated();

    let payload;
    try {
      payload = tokens.verify(token);
    } catch {
      throw unauthenticated('Invalid or expired token');
    }

    const user = users.findById(payload.userId);
    if (!user) throw unauthenticated('Account no longer exists');

    res.locals.auth = { userId: user.id, role: user.role } satisfies AuthContext;
    next();
  };
}

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (authOf(res).role !== 'admin') {
    throw forbidden('ADMIN_ONLY', 'This action requires an administrator');
  }
  next();
}
