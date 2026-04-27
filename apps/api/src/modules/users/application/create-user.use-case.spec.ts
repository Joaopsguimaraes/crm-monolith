import { beforeEach, describe, expect, it } from 'vitest';
import { CreateUserUseCase } from './create-user.use-case';
import { UserAlreadyExistsError } from './errors';
import type { UserRepository } from './ports/user-repository.port';

describe('CreateUserUseCase', () => {
  let repository: UserRepository;
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    repository = {
      findById: () => Promise.resolve(null),
      findByEmail: () => Promise.resolve(null),
      save: (user) => Promise.resolve(user),
    };
    useCase = new CreateUserUseCase(repository);
  });

  it('creates a user with normalized email', async () => {
    const user = await useCase.execute({ name: 'Ada Lovelace', email: 'ADA@example.com' });

    expect(user.name).toBe('Ada Lovelace');
    expect(user.email.value).toBe('ada@example.com');
  });

  it('rejects duplicated emails', async () => {
    const createdUser = await useCase.execute({ name: 'Ada Lovelace', email: 'ada@example.com' });
    repository.findByEmail = () => Promise.resolve(createdUser);

    await expect(
      useCase.execute({ name: 'Ada Lovelace', email: 'ada@example.com' }),
    ).rejects.toBeInstanceOf(UserAlreadyExistsError);
  });
});
