import { Router } from 'express';
import type { AuthService } from '../services/authService';
import type { UserRepository } from '../repositories/userRepository';
import { toPublicUser } from '../domain/user';
import { authOf } from '../middleware/authenticate';
import { loginSchema, registerSchema } from '../validation/authSchemas';
import { parse } from '../validation/validate';

export function authRoutes(
  auth: AuthService,
  users: UserRepository,
  authenticate: ReturnType<typeof import('../middleware/authenticate').authenticate>,
) {
  const router = Router();

  router.post('/register', async (req, res) => {
    const result = await auth.register(parse(registerSchema, req.body));
    res.status(201).json(result);
  });

  router.post('/login', async (req, res) => {
    res.json(await auth.login(parse(loginSchema, req.body)));
  });

  router.get('/me', authenticate, (_req, res) => {
    const user = users.findById(authOf(res).userId)!;
    res.json({ user: toPublicUser(user) });
  });

  return router;
}
