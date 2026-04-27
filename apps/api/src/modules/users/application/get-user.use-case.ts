import { Inject, Injectable } from '@nestjs/common';
import { User } from '../domain/user';
import type { UserRepository } from './ports/user-repository.port';
import { USER_REPOSITORY } from './ports/user-repository.token';
import { UserNotFoundError } from './user-not-found.error';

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
