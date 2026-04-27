import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomerOwnerResponseDto } from './customer-owner-response.dto';

type CustomerSearchItem = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  owner: {
    id: string;
    name: string;
    email: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class CustomerSearchItemResponseDto {
  @ApiProperty({ type: String, example: 'd3d77ead-0f4f-404d-9c34-23df7777cb16' })
  id!: string;

  @ApiProperty({ type: String, example: 'Acme Inc' })
  name!: string;

  @ApiProperty({ type: String, example: 'sales@acme.example' })
  email!: string;

  @ApiPropertyOptional({ type: String, example: '+55 11 99999-9999' })
  phone!: string | null;

  @ApiProperty({ type: CustomerOwnerResponseDto })
  owner!: CustomerOwnerResponseDto;

  @ApiProperty({ type: Boolean, example: true })
  isActive!: boolean;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-04-25T13:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-04-25T13:00:00.000Z' })
  updatedAt!: string;

  static fromSearchItem(item: CustomerSearchItem): CustomerSearchItemResponseDto {
    return {
      id: item.id,
      name: item.name,
      email: item.email,
      phone: item.phone,
      owner: item.owner,
      isActive: item.isActive,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    };
  }
}
