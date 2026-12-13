export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

/** The user shape that is safe to send to clients. */
export type PublicUser = Omit<User, 'passwordHash' | 'createdAt'>;

export const toPublicUser = ({ id, name, email, role }: User): PublicUser => ({
  id,
  name,
  email,
  role,
});
