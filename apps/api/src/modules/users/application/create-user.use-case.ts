import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { User } from '../domain/user';
import { UserAlreadyExistsError } from './errors';
import { USER_REPOSITORY, type UserRepository } from './ports/user-repository.port';

export type CreateUserInput = {
  name: string;
  email: string;
};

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
