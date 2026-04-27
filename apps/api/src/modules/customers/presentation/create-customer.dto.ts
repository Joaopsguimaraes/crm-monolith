import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomerAddressInputDto } from './customer-address-input.dto';

export class CreateCustomerDto {
  @ApiProperty({ type: String, example: 'Acme Inc' })
  name!: string;

  @ApiProperty({ type: String, example: 'sales@acme.example' })
  email!: string;

  @ApiProperty({ type: String, example: '22d9f721-ef4c-44fb-b106-927e7db8348d' })
  ownerId!: string;

  @ApiPropertyOptional({ type: String, example: 'https://cdn.example.com/acme.png' })
  avatarUrl?: string | null;

  @ApiPropertyOptional({ type: String, example: 'https://www.linkedin.com/company/acme' })
  linkedInUrl?: string | null;

  @ApiPropertyOptional({ type: String, example: 'https://www.instagram.com/acme' })
  instagramUrl?: string | null;

  @ApiPropertyOptional({ type: String, example: 'https://acme.example' })
  website?: string | null;

  @ApiPropertyOptional({ type: String, example: '+55 11 99999-9999' })
  phone?: string | null;

  @ApiPropertyOptional({ type: String, example: 'Main contact: Grace Hopper' })
  contact?: string | null;

  @ApiPropertyOptional({ type: CustomerAddressInputDto, isArray: true })
  addresses?: CustomerAddressInputDto[];
}
