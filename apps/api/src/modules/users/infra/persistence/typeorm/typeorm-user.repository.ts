import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository, type FindManyOptions } from 'typeorm';
import type { ListUsersInput } from '../../../application/ports/list-users.input';
import { USER_LIST_LIMITS } from '../../../application/ports/user-list-limits';
import type { UserRepository } from '../../../application/ports/user-repository.port';
import type { User } from '../../../domain/user';
import { UserMapper } from './user.mapper';
import { UserOrmEntity } from './user.orm-entity';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly repository: Repository<UserOrmEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { email: email.trim().toLowerCase() } });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async list(input: ListUsersInput = {}): Promise<User[]> {
    const search = input.search?.trim();
    const options: FindManyOptions<UserOrmEntity> = {
      order: { name: 'ASC', email: 'ASC' },
      take: normalizeLimit(input.limit),
    };

    if (search) {
      const searchPattern = `%${search}%`;
      options.where = [{ name: ILike(searchPattern) }, { email: ILike(searchPattern) }];
    }

    const entities = await this.repository.find(options);
    return entities.map((entity) => UserMapper.toDomain(entity));
  }

  async save(user: User): Promise<User> {
    const saved = await this.repository.save(UserMapper.toPersistence(user));
    return UserMapper.toDomain(saved);
  }
}

const normalizeLimit = (limit?: number): number => {
  if (!limit || !Number.isFinite(limit)) {
    return USER_LIST_LIMITS.default;
  }

  return Math.min(Math.max(Math.trunc(limit), 1), USER_LIST_LIMITS.max);
};
