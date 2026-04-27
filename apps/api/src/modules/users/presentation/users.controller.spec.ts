import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateUserUseCase } from '../application/create-user.use-case';
import { GetUserUseCase } from '../application/get-user.use-case';
import { ListUsersUseCase } from '../application/list-users.use-case';
import { UserAlreadyExistsError } from '../application/user-already-exists.error';
import { UserNotFoundError } from '../application/user-not-found.error';
import { User } from '../domain/user';
import { UsersController } from './users.controller';

describe('UsersController', () => {
  let controller: UsersController;
  let createUserUseCase: UseCaseMock;
  let getUserUseCase: UseCaseMock;
  let listUsersUseCase: UseCaseMock;

  beforeEach(async () => {
    createUserUseCase = { execute: vi.fn() };
    getUserUseCase = { execute: vi.fn() };
    listUsersUseCase = { execute: vi.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        { provide: CreateUserUseCase, useValue: createUserUseCase },
        { provide: GetUserUseCase, useValue: getUserUseCase },
        { provide: ListUsersUseCase, useValue: listUsersUseCase },
        {
          provide: UsersController,
          useFactory: (
            createUseCase: CreateUserUseCase,
            getUseCase: GetUserUseCase,
            listUseCase: ListUsersUseCase,
          ) => new UsersController(createUseCase, getUseCase, listUseCase),
          inject: [CreateUserUseCase, GetUserUseCase, ListUsersUseCase],
        },
      ],
    }).compile();

    controller = moduleRef.get(UsersController);
  });

  it('returns owner selection options with the expected response shape', async () => {
    const user = createUser();
    listUsersUseCase.execute.mockResolvedValue([user]);
    const query = {
      search: 'ada',
      limit: 5,
    };

    const response = await controller.list(query);

    expect(listUsersUseCase.execute).toHaveBeenCalledWith(query);
    expect(response).toEqual([
      {
        id: user.id,
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      },
    ]);
  });

  it('creates users and maps duplicate emails to conflict responses', async () => {
    const user = createUser();
    createUserUseCase.execute.mockResolvedValueOnce(user);

    await expect(
      controller.create({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      }),
    ).resolves.toEqual({
      id: user.id,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      createdAt: '2026-04-25T13:00:00.000Z',
      updatedAt: '2026-04-25T13:00:00.000Z',
    });

    createUserUseCase.execute.mockRejectedValueOnce(new UserAlreadyExistsError('ada@example.com'));

    await expect(
      controller.create({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns user details and maps missing users to not found responses', async () => {
    const user = createUser();
    getUserUseCase.execute.mockResolvedValueOnce(user);

    await expect(controller.findById(user.id)).resolves.toMatchObject({
      id: user.id,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });

    getUserUseCase.execute.mockRejectedValueOnce(new UserNotFoundError(user.id));

    await expect(controller.findById(user.id)).rejects.toBeInstanceOf(NotFoundException);
  });
});

type UseCaseMock = {
  execute: ReturnType<typeof vi.fn>;
};

const createUser = (): User =>
  User.create({
    id: '22d9f721-ef4c-44fb-b106-927e7db8348d',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    now: new Date('2026-04-25T13:00:00.000Z'),
  });
