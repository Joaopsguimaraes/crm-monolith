import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { z } from 'zod';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { CreateCustomerUseCase } from '../application/create-customer.use-case';
import { DeactivateCustomerUseCase } from '../application/deactivate-customer.use-case';
import { CustomerApplicationError } from '../application/errors';
import { GetCustomerUseCase } from '../application/get-customer.use-case';
import { SearchCustomersUseCase } from '../application/search-customers.use-case';
import { UpdateCustomerUseCase } from '../application/update-customer.use-case';
import { CreateCustomerDto } from './create-customer.dto';
import { createCustomerSchema } from './create-customer.schema';
import { CustomerResponseDto } from './customer-response.dto';
import { CustomerSearchResponseDto } from './customer-search-response.dto';
import { searchCustomersQuerySchema } from './search-customers-query.schema';
import { UpdateCustomerDto } from './update-customer.dto';
import { updateCustomerSchema } from './update-customer.schema';

type CreateCustomerBody = z.infer<typeof createCustomerSchema>;
type SearchCustomersQuery = z.infer<typeof searchCustomersQuerySchema>;
type UpdateCustomerBody = z.infer<typeof updateCustomerSchema>;

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  private readonly logger = new Logger(CustomersController.name);

  constructor(
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    private readonly getCustomerUseCase: GetCustomerUseCase,
    private readonly searchCustomersUseCase: SearchCustomersUseCase,
    private readonly deactivateCustomerUseCase: DeactivateCustomerUseCase,
  ) {}

  @Get()
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive', 'all'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiOkResponse({ type: CustomerSearchResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  async list(
    @Query(new ZodValidationPipe(searchCustomersQuerySchema)) query: SearchCustomersQuery,
  ): Promise<CustomerSearchResponseDto> {
    const result = await this.searchCustomersUseCase.execute(query);
    return CustomerSearchResponseDto.fromResult(result);
  }

  @Post()
  @ApiBody({ type: CreateCustomerDto })
  @ApiCreatedResponse({ type: CustomerResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid customer payload or missing owner' })
  @ApiConflictResponse({ description: 'Customer email already exists' })
  async create(
    @Body(new ZodValidationPipe(createCustomerSchema)) body: CreateCustomerBody,
  ): Promise<CustomerResponseDto> {
    try {
      const result = await this.createCustomerUseCase.execute(body);

      this.logger.log({
        event: 'customer.created',
        customerId: result.customer.id,
        ownerId: result.customer.ownerId,
      });

      return CustomerResponseDto.fromDomain(result.customer, result.owner);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: CustomerResponseDto })
  @ApiBadRequestResponse({ description: 'Customer owner is missing' })
  @ApiNotFoundResponse({ description: 'Customer not found' })
  async findById(@Param('id') id: string): Promise<CustomerResponseDto> {
    try {
      const result = await this.getCustomerUseCase.execute(id);
      return CustomerResponseDto.fromDomain(result.customer, result.owner);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  @Patch(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiBody({ type: UpdateCustomerDto })
  @ApiOkResponse({ type: CustomerResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid customer payload or missing owner' })
  @ApiNotFoundResponse({ description: 'Customer not found' })
  @ApiConflictResponse({ description: 'Customer email already exists' })
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateCustomerSchema)) body: UpdateCustomerBody,
  ): Promise<CustomerResponseDto> {
    try {
      const result = await this.updateCustomerUseCase.execute(id, body);

      this.logger.log({
        event: 'customer.updated',
        customerId: result.customer.id,
        ownerId: result.customer.ownerId,
      });

      return CustomerResponseDto.fromDomain(result.customer, result.owner);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({ name: 'id', type: String })
  @ApiNoContentResponse({ description: 'Customer deactivated' })
  @ApiNotFoundResponse({ description: 'Customer not found' })
  async deactivate(@Param('id') id: string): Promise<void> {
    try {
      const customer = await this.deactivateCustomerUseCase.execute(id);

      this.logger.log({
        event: 'customer.deactivated',
        customerId: customer.id,
      });
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  private toHttpException(error: unknown): Error {
    if (!(error instanceof CustomerApplicationError)) {
      return error instanceof Error ? error : new Error('Unexpected customer error');
    }

    if (error.code === 'CUSTOMER_INVALID_INPUT' || error.code === 'CUSTOMER_OWNER_NOT_FOUND') {
      return new BadRequestException(error.message);
    }

    if (error.code === 'CUSTOMER_NOT_FOUND') {
      return new NotFoundException(error.message);
    }

    return new ConflictException(error.message);
  }
}
