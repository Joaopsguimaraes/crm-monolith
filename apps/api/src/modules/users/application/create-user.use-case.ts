import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { User } from '../domain/user';
import type { CreateUserInput } from './create-user.input';
import { UserAlreadyExistsError } from './user-already-exists.error';
import type { UserRepository } from './ports/user-repository.port';
import { USER_REPOSITORY } from './ports/user-repository.token';

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new UserAlreadyExistsError(input.email);
    }

    const user = User.create({
      id: randomUUID(),
      name: input.name,
      email: input.email,
    });

    return this.userRepository.save(user);
  }
}
