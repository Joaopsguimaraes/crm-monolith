import { Inject, Injectable } from '@nestjs/common';
import { User } from '../domain/user';
import { UserNotFoundError } from './errors';
import { USER_REPOSITORY, type UserRepository } from './ports/user-repository.port';

@Injectable()
export class GetUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundError(id);
    }

    return user;
  }
}
