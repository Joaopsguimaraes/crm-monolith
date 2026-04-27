import { beforeEach, describe, expect, it, vi } from 'vitest';
import { User } from '../domain/user';
import { ListUsersUseCase } from './list-users.use-case';
import type { UserRepository } from './ports/user-repository.port';

describe('ListUsersUseCase', () => {
  let repository: UserRepository;
  let useCase: ListUsersUseCase;
  let list: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    list = vi.fn(() =>
      Promise.resolve([
        User.create({
          id: '22d9f721-ef4c-44fb-b106-927e7db8348d',
          name: 'Ada Lovelace',
          email: 'ada@example.com',
        }),
      ]),
    );
    repository = {
      findById: () => Promise.resolve(null),
      findByEmail: () => Promise.resolve(null),
      list,
      save: (user) => Promise.resolve(user),
    };
    useCase = new ListUsersUseCase(repository);
  });

  it('returns user options from the repository list contract', async () => {
    const users = await useCase.execute({ search: 'ada', limit: 5 });

    expect(users).toHaveLength(1);
    expect(users[0]?.email.value).toBe('ada@example.com');
    expect(list).toHaveBeenCalledWith({ search: 'ada', limit: 5 });
  });

  it('uses an empty list input by default', async () => {
    await useCase.execute();

    expect(list).toHaveBeenCalledWith({});
  });
});
