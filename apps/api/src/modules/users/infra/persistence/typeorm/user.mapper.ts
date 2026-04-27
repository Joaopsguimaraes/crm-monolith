import { Email } from '../../../domain/email.vo';
import { User } from '../../../domain/user';
import { UserOrmEntity } from './user.orm-entity';

export class UserMapper {
  static toDomain(entity: UserOrmEntity): User {
    return User.restore({
      id: entity.id,
      name: entity.name,
      email: Email.create(entity.email),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toPersistence(user: User): UserOrmEntity {
    const entity = new UserOrmEntity();
    entity.id = user.id;
    entity.name = user.name;
    entity.email = user.email.value;
    entity.createdAt = user.createdAt;
    entity.updatedAt = user.updatedAt;
    return entity;
  }
}
