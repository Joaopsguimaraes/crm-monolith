import { Inject, Injectable } from '@nestjs/common';
import { customerInputNormalizer } from './customer-input-normalizer';
import type { CustomerRepository } from './ports/customer-repository.port';
import { CUSTOMER_REPOSITORY } from './ports/customer-repository.token';

type SearchCustomersInput = {
  search?: string;
  status?: 'active' | 'inactive' | 'all';
  page?: number;
  pageSize?: number;
};

@Injectable()
export class SearchCustomersUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(input: SearchCustomersInput = {}): ReturnType<CustomerRepository['search']> {
    return this.customerRepository.search({
      search: customerInputNormalizer.optionalString(input.search) ?? undefined,
      status: input.status ?? 'active',
      page: normalizePage(input.page),
      pageSize: normalizePageSize(input.pageSize),
    });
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
