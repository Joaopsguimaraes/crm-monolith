import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerAddressInputDto {
  @ApiPropertyOptional({ type: String, example: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7' })
  id?: string;

  @ApiPropertyOptional({ type: String, example: 'Avenida Paulista' })
  street?: string | null;

  @ApiPropertyOptional({ type: String, example: '1000' })
  number?: string | null;

  @ApiProperty({ type: String, example: 'Sao Paulo' })
  city!: string;

  @ApiProperty({ type: String, example: 'SP' })
  state!: string;

  @ApiPropertyOptional({ type: String, example: 'Brazil' })
  country?: string | null;

  @ApiPropertyOptional({ type: String, example: '01310-100' })
  postalCode?: string | null;

  @ApiPropertyOptional({ type: String, example: '10th floor' })
  complement?: string | null;
}
