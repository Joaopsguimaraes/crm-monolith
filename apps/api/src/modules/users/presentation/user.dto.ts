import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';
import type { User } from '../domain/user';

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z
    .string()
    .trim()
    .email()
    .max(180)
    .transform((email) => email.toLowerCase()),
});

export type CreateUserBody = z.infer<typeof createUserSchema>;

export class CreateUserDto {
  @ApiProperty({ type: String, example: 'Ada Lovelace' })
  name!: string;

  @ApiProperty({ type: String, example: 'ada@example.com' })
  email!: string;
}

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
