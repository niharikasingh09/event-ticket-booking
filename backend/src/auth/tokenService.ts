import jwt, { SignOptions } from 'jsonwebtoken';
import type { Role } from '../domain/user';

export interface TokenPayload {
  userId: number;
  role: Role;
}

export interface TokenService {
  issue(payload: TokenPayload): string;
  /** Returns the payload, or throws if the token is invalid or expired. */
  verify(token: string): TokenPayload;
}

export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  issue({ userId, role }: TokenPayload): string {
    const options: SignOptions = {
      subject: String(userId),
      expiresIn: this.expiresIn as SignOptions['expiresIn'],
    };
    return jwt.sign({ role }, this.secret, options);
  }

  verify(token: string): TokenPayload {
    const decoded = jwt.verify(token, this.secret) as jwt.JwtPayload;
    return { userId: Number(decoded.sub), role: decoded.role as Role };
  }
}
