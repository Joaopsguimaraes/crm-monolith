import { Inject, Injectable } from '@nestjs/common';
import type { UserRepository } from '../../users/application/ports/user-repository.port';
import { USER_REPOSITORY } from '../../users/application/ports/user-repository.token';
import type { Customer } from '../domain/customer';
import { CustomerApplicationError } from './errors';
import { customerOwnerSummary } from './customer-owner-summary';
import type { CustomerRepository } from './ports/customer-repository.port';
import { CUSTOMER_REPOSITORY } from './ports/customer-repository.token';

@Injectable()
export class GetCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(customerId: string): Promise<{
    customer: Customer;
    owner: {
      id: string;
      name: string;
      email: string;
    };
  }> {
    const customer = await this.customerRepository.findById(customerId);

    if (!customer) {
      throw CustomerApplicationError.missingCustomer(customerId);
    }

    const owner = await this.userRepository.findById(customer.ownerId);

    if (!owner) {
      throw CustomerApplicationError.missingOwner(customer.ownerId);
    }

    return {
      customer,
      owner: customerOwnerSummary.fromUser(owner),
    };
  }
}
