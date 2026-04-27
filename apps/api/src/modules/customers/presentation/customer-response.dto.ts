import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Customer } from '../domain/customer';
import { CustomerAddressResponseDto } from './customer-address-response.dto';
import { CustomerOwnerResponseDto } from './customer-owner-response.dto';

type CustomerResponseOwner = {
  id: string;
  name: string;
  email: string;
};

export class CustomerResponseDto {
  @ApiProperty({ type: String, example: 'd3d77ead-0f4f-404d-9c34-23df7777cb16' })
  id!: string;

  @ApiProperty({ type: String, example: 'Acme Inc' })
  name!: string;

  @ApiProperty({ type: String, example: 'sales@acme.example' })
  email!: string;

  @ApiProperty({ type: CustomerOwnerResponseDto })
  owner!: CustomerOwnerResponseDto;

  @ApiPropertyOptional({ type: String, example: 'https://cdn.example.com/acme.png' })
  avatarUrl!: string | null;

  @ApiPropertyOptional({ type: String, example: 'https://www.linkedin.com/company/acme' })
  linkedInUrl!: string | null;

  @ApiPropertyOptional({ type: String, example: 'https://www.instagram.com/acme' })
  instagramUrl!: string | null;

  @ApiPropertyOptional({ type: String, example: 'https://acme.example' })
  website!: string | null;

  @ApiPropertyOptional({ type: String, example: '+55 11 99999-9999' })
  phone!: string | null;

  @ApiPropertyOptional({ type: String, example: 'Main contact: Grace Hopper' })
  contact!: string | null;

  @ApiProperty({ type: Boolean, example: true })
  isActive!: boolean;

  @ApiProperty({ type: CustomerAddressResponseDto, isArray: true })
  addresses!: CustomerAddressResponseDto[];

  @ApiProperty({ type: String, format: 'date-time', example: '2026-04-25T13:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-04-25T13:00:00.000Z' })
  updatedAt!: string;

  static fromDomain(customer: Customer, owner: CustomerResponseOwner): CustomerResponseDto {
    return {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      owner,
      avatarUrl: customer.avatarUrl,
      linkedInUrl: customer.linkedInUrl,
      instagramUrl: customer.instagramUrl,
      website: customer.website,
      phone: customer.phone,
      contact: customer.contact,
      isActive: customer.isActive,
      addresses: customer.addresses.map((address) =>
        CustomerAddressResponseDto.fromDomain(address),
      ),
      createdAt: customer.createdAt.toISOString(),
      updatedAt: customer.updatedAt.toISOString(),
    };
  }
}
