import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../domain/user';

export class UserResponseDto {
  @ApiProperty({ type: String, example: '22d9f721-ef4c-44fb-b106-927e7db8348d' })
  id!: string;

  @ApiProperty({ type: String, example: 'Ada Lovelace' })
  name!: string;

  @ApiProperty({ type: String, example: 'ada@example.com' })
  email!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-04-25T13:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-04-25T13:00:00.000Z' })
  updatedAt!: string;

  static fromDomain(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email.value,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
