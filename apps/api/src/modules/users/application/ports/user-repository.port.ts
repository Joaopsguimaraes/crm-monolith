import type { User } from '../../domain/user';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export type UserRepository = {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<User>;
};
