import { Inject, Injectable } from '@nestjs/common';
import type { Customer } from '../domain/customer';
import { CustomerApplicationError } from './errors';
import type { CustomerRepository } from './ports/customer-repository.port';
import { CUSTOMER_REPOSITORY } from './ports/customer-repository.token';

@Injectable()
export class DeactivateCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(customerId: string): Promise<Customer> {
    const customer = await this.customerRepository.findById(customerId);

    if (!customer) {
      throw CustomerApplicationError.missingCustomer(customerId);
    }

    if (!customer.isActive) {
      return customer;
    }

    customer.deactivate();
    return this.customerRepository.save(customer);
  }
}
