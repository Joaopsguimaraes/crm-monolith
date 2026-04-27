import type { FindManyOptions, Repository } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';
import { USER_LIST_LIMITS } from '../../../application/ports/user-list-limits';
import { TypeOrmUserRepository } from './typeorm-user.repository';
import { UserOrmEntity } from './user.orm-entity';

describe('TypeOrmUserRepository', () => {
  it('lists users with the default bounded limit', async () => {
    const find = vi.fn(() => Promise.resolve([createUserEntity()]));
    const repository = new TypeOrmUserRepository({ find } as unknown as Repository<UserOrmEntity>);

    const users = await repository.list();

    expect(users).toHaveLength(1);
    expect(users[0]?.email.value).toBe('ada@example.com');
    expect(find).toHaveBeenCalledWith({
      order: { name: 'ASC', email: 'ASC' },
      take: USER_LIST_LIMITS.default,
    });
  });

  it('searches by name or email with a caller-provided limit', async () => {
    let options: FindManyOptions<UserOrmEntity> | undefined;
    const find = vi.fn((findOptions?: FindManyOptions<UserOrmEntity>) => {
      options = findOptions;
      return Promise.resolve([createUserEntity()]);
    });
    const repository = new TypeOrmUserRepository({ find } as unknown as Repository<UserOrmEntity>);

    await repository.list({ search: '  ada  ', limit: 5 });

    expect(options).toMatchObject({
      order: { name: 'ASC', email: 'ASC' },
      take: 5,
    });
    const where = options?.where;
    expect(Array.isArray(where)).toBe(true);

    if (!Array.isArray(where)) {
      throw new Error('Expected search where options to be an OR array');
    }

    expect(where[0]).toHaveProperty('name');
    expect(where[1]).toHaveProperty('email');
    expect(JSON.stringify(where)).toContain('%ada%');
    expect(JSON.stringify(where)).toContain('ilike');
  });

  it('clamps direct repository limits to the owner lookup cap', async () => {
    const find = vi.fn(() => Promise.resolve([]));
    const repository = new TypeOrmUserRepository({ find } as unknown as Repository<UserOrmEntity>);

    await repository.list({ limit: USER_LIST_LIMITS.max + 100 });

    expect(find).toHaveBeenCalledWith({
      order: { name: 'ASC', email: 'ASC' },
      take: USER_LIST_LIMITS.max,
    });
  });
});

const createUserEntity = (): UserOrmEntity => {
  const entity = new UserOrmEntity();
  entity.id = '22d9f721-ef4c-44fb-b106-927e7db8348d';
  entity.name = 'Ada Lovelace';
  entity.email = 'ada@example.com';
  entity.createdAt = new Date('2026-04-25T13:00:00.000Z');
  entity.updatedAt = new Date('2026-04-25T13:00:00.000Z');
  return entity;
};
