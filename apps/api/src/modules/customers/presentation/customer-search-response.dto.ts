import { ApiProperty } from '@nestjs/swagger';
import { CustomerSearchItemResponseDto } from './customer-search-item-response.dto';

type CustomerSearchResult = {
  items: Parameters<typeof CustomerSearchItemResponseDto.fromSearchItem>[0][];
  total: number;
  page: number;
  pageSize: number;
};

export class CustomerSearchResponseDto {
  @ApiProperty({ type: CustomerSearchItemResponseDto, isArray: true })
  items!: CustomerSearchItemResponseDto[];

  @ApiProperty({ type: Number, example: 42 })
  total!: number;

  @ApiProperty({ type: Number, example: 1 })
  page!: number;

  @ApiProperty({ type: Number, example: 20 })
  pageSize!: number;

  static fromResult(result: CustomerSearchResult): CustomerSearchResponseDto {
    return {
      items: result.items.map((item) => CustomerSearchItemResponseDto.fromSearchItem(item)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }
}
