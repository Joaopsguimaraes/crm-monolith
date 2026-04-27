import type { User } from '../../domain/user';
import type { ListUsersInput } from './list-users.input';

export type UserRepository = {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  list(input?: ListUsersInput): Promise<User[]>;
  save(user: User): Promise<User>;
};
