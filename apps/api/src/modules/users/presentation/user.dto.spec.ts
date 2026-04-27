import { describe, expect, it } from 'vitest';
import { USER_LIST_LIMITS } from '../application/ports/user-list-limits';
import { User } from '../domain/user';
import { listUsersQuerySchema } from './list-users-query.schema';
import { UserOptionResponseDto } from './user-option-response.dto';

describe('listUsersQuerySchema', () => {
  it('applies the default limit when no query params are sent', () => {
    expect(listUsersQuerySchema.parse({})).toEqual({ limit: USER_LIST_LIMITS.default });
  });

  it('trims search and coerces limit from query strings', () => {
    expect(listUsersQuerySchema.parse({ search: '  ada  ', limit: '5' })).toEqual({
      search: 'ada',
      limit: 5,
    });
  });

  it('rejects invalid limits', () => {
    expect(() => listUsersQuerySchema.parse({ limit: USER_LIST_LIMITS.max + 1 })).toThrow();
    expect(() => listUsersQuerySchema.parse({ limit: '0' })).toThrow();
  });
});

describe('UserOptionResponseDto', () => {
  it('exposes only owner selector fields', () => {
    const user = User.create({
      id: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });

    expect(UserOptionResponseDto.fromDomain(user)).toEqual({
      id: user.id,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });
  });
});
