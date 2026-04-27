import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../domain/user';

export class UserOptionResponseDto {
  @ApiProperty({ type: String, example: '22d9f721-ef4c-44fb-b106-927e7db8348d' })
  id!: string;

  @ApiProperty({ type: String, example: 'Ada Lovelace' })
  name!: string;

  @ApiProperty({ type: String, example: 'ada@example.com' })
  email!: string;

  static fromDomain(user: User): UserOptionResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email.value,
    };
  }
}
