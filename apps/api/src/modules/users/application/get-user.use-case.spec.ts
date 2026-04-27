import { beforeEach, describe, expect, it } from 'vitest';
import { User } from '../domain/user';
import { GetUserUseCase } from './get-user.use-case';
import type { UserRepository } from './ports/user-repository.port';
import { UserNotFoundError } from './user-not-found.error';

describe('GetUserUseCase', () => {
  let repository: UserRepository;
  let useCase: GetUserUseCase;

  beforeEach(() => {
    repository = {
      findById: () => Promise.resolve(null),
      findByEmail: () => Promise.resolve(null),
      list: () => Promise.resolve([]),
      save: (user) => Promise.resolve(user),
    };
    useCase = new GetUserUseCase(repository);
  });

  it('returns an existing user by id', async () => {
    const existingUser = User.create({
      id: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });
    repository.findById = () => Promise.resolve(existingUser);

    await expect(useCase.execute(existingUser.id)).resolves.toBe(existingUser);
  });

  it('rejects an unknown user id', async () => {
    await expect(useCase.execute('missing-user-id')).rejects.toBeInstanceOf(UserNotFoundError);
  });
});
