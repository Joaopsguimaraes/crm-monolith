import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository, type FindOptionsWhere } from 'typeorm';
import type { CustomerRepository } from '../../../application/ports/customer-repository.port';
import type { Customer } from '../../../domain/customer';
import { CustomerMapper } from './customer.mapper';
import { CustomerOrmEntity } from './customer.orm-entity';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepository {
  private readonly logger = new Logger(TypeOrmCustomerRepository.name);

  constructor(
    @InjectRepository(CustomerOrmEntity)
    private readonly repository: Repository<CustomerOrmEntity>,
  ) {}

  async findById(id: string): Promise<Customer | null> {
    return this.withRepositoryErrorLogging('findById', { customerId: id }, async () => {
      const entity = await this.repository.findOne({
        where: { id },
        relations: { addresses: true, owner: true },
      });
      return entity ? CustomerMapper.toDomain(entity) : null;
    });
  }

  async findByEmail(email: string): Promise<Customer | null> {
    return this.withRepositoryErrorLogging('findByEmail', {}, async () => {
      const entity = await this.repository.findOne({
        where: { email: email.trim().toLowerCase() },
        relations: { addresses: true, owner: true },
      });
      return entity ? CustomerMapper.toDomain(entity) : null;
    });
  }

  async search(input: {
    search?: string;
    status?: 'active' | 'inactive' | 'all';
    page?: number;
    pageSize?: number;
  }): Promise<{
    items: ReturnType<typeof CustomerMapper.toSearchItem>[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    return this.withRepositoryErrorLogging('search', {}, async () => {
      const page = normalizePage(input.page);
      const pageSize = normalizePageSize(input.pageSize);
      const [entities, total] = await this.repository.findAndCount({
        where: buildWhere(input),
        relations: { owner: true },
        order: { name: 'ASC', email: 'ASC' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      });

      return {
        items: entities.map((entity) => CustomerMapper.toSearchItem(entity)),
        total,
        page,
        pageSize,
      };
    });
  }

  async save(customer: Customer): Promise<Customer> {
    return this.withRepositoryErrorLogging('save', { customerId: customer.id }, async () => {
      const saved = await this.repository.save(CustomerMapper.toPersistence(customer));
      const entity = await this.repository.findOne({
        where: { id: saved.id },
        relations: { addresses: true, owner: true },
      });

      if (!entity) {
        throw new Error(`Saved customer ${saved.id} could not be loaded`);
      }

      return CustomerMapper.toDomain(entity);
    });
  }

  private async withRepositoryErrorLogging<T>(
    operation: string,
    metadata: Record<string, string>,
    action: () => Promise<T>,
  ): Promise<T> {
    try {
      return await action();
    } catch (error) {
      this.logger.error({
        event: 'customers.repository_error',
        operation,
        ...metadata,
        errorName: error instanceof Error ? error.name : 'UnknownError',
      });

      throw error;
    }
  }
}

const normalizePage = (page?: number): number => {
  if (!page || !Number.isFinite(page)) {
    return 1;
  }

  return Math.max(Math.trunc(page), 1);
};

const normalizePageSize = (pageSize?: number): number => {
  if (!pageSize || !Number.isFinite(pageSize)) {
    return 20;
  }

  return Math.min(Math.max(Math.trunc(pageSize), 1), 100);
};

const buildWhere = (input: {
  search?: string;
  status?: 'active' | 'inactive' | 'all';
}): FindOptionsWhere<CustomerOrmEntity>[] | FindOptionsWhere<CustomerOrmEntity> => {
  const search = input.search?.trim();
  const status = input.status ?? 'active';
  const statusWhere =
    status === 'all'
      ? {}
      : {
          isActive: status === 'active',
        };

  if (!search) {
    return statusWhere;
  }

  const pattern = `%${search}%`;
  return [
    { ...statusWhere, name: ILike(pattern) },
    { ...statusWhere, email: ILike(pattern) },
    { ...statusWhere, phone: ILike(pattern) },
  ];
};
