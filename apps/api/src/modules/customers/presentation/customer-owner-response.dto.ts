import { ApiProperty } from '@nestjs/swagger';

export class CustomerOwnerResponseDto {
  @ApiProperty({ type: String, example: '22d9f721-ef4c-44fb-b106-927e7db8348d' })
  id!: string;

  @ApiProperty({ type: String, example: 'Ada Lovelace' })
  name!: string;

  @ApiProperty({ type: String, example: 'ada@example.com' })
  email!: string;
}
