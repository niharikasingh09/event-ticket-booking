import type { Clock } from '../clock';
import { conflict, AppError } from '../errors';
import type { PasswordHasher } from '../auth/passwordHasher';
import type { TokenService } from '../auth/tokenService';
import { PublicUser, toPublicUser } from '../domain/user';
import type { UserRepository } from '../repositories/userRepository';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

const normaliseEmail = (email: string) => email.trim().toLowerCase();

/** Handles account creation and credential checks. */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
    private readonly clock: Clock,
  ) {}

  async register({ name, email, password }: RegisterInput): Promise<AuthResult> {
    const normalised = normaliseEmail(email);
    if (this.users.findByEmail(normalised)) {
      throw conflict('EMAIL_TAKEN', 'An account with this email already exists');
    }

    // Self-registration always creates a regular user; admins are provisioned out of band.
    const user = this.users.create({
      name: name.trim(),
      email: normalised,
      passwordHash: await this.hasher.hash(password),
      role: 'user',
      createdAt: this.clock.now().toISOString(),
    });

    return { user: toPublicUser(user), token: this.tokens.issue({ userId: user.id, role: user.role }) };
  }

  async login({ email, password }: LoginInput): Promise<AuthResult> {
    const user = this.users.findByEmail(normaliseEmail(email));
    // Same error for "no such user" and "wrong password" to avoid revealing which emails exist.
    if (!user || !(await this.hasher.verify(password, user.passwordHash))) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
    }
    return { user: toPublicUser(user), token: this.tokens.issue({ userId: user.id, role: user.role }) };
  }
}
