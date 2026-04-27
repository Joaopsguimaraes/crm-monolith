import {
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { z } from 'zod';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { CreateUserUseCase } from '../application/create-user.use-case';
import { GetUserUseCase } from '../application/get-user.use-case';
import { ListUsersUseCase } from '../application/list-users.use-case';
import { UserAlreadyExistsError } from '../application/user-already-exists.error';
import { UserNotFoundError } from '../application/user-not-found.error';
import { CreateUserDto } from './create-user.dto';
import { createUserSchema } from './create-user.schema';
import { listUsersQuerySchema } from './list-users-query.schema';
import { UserOptionResponseDto } from './user-option-response.dto';
import { UserResponseDto } from './user-response.dto';

type CreateUserBody = z.infer<typeof createUserSchema>;
type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  @Post()
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiConflictResponse({ description: 'User email already exists' })
  async create(
    @Body(new ZodValidationPipe(createUserSchema)) body: CreateUserBody,
  ): Promise<UserResponseDto> {
    try {
      const user = await this.createUserUseCase.execute(body);
      return UserResponseDto.fromDomain(user);
    } catch (error) {
      if (error instanceof UserAlreadyExistsError) {
        throw new ConflictException(error.message);
      }

      throw error;
    }
  }

  @Get()
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOkResponse({ type: UserOptionResponseDto, isArray: true })
  async list(
    @Query(new ZodValidationPipe(listUsersQuerySchema)) query: ListUsersQuery,
  ): Promise<UserOptionResponseDto[]> {
    const users = await this.listUsersUseCase.execute(query);
    return users.map((user) => UserOptionResponseDto.fromDomain(user));
  }

  @Get(':id')
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: 'User not found' })
  async findById(@Param('id') id: string): Promise<UserResponseDto> {
    try {
      const user = await this.getUserUseCase.execute(id);
      return UserResponseDto.fromDomain(user);
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw error;
    }
  }
}
