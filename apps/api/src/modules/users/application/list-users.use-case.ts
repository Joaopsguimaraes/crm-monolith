import { Inject, Injectable } from '@nestjs/common';
import type { User } from '../domain/user';
import type { ListUsersInput } from './ports/list-users.input';
import type { UserRepository } from './ports/user-repository.port';
import { USER_REPOSITORY } from './ports/user-repository.token';

@Injectable()
export class ListUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: ListUsersInput = {}): Promise<User[]> {
    return this.userRepository.list(input);
  }
}
