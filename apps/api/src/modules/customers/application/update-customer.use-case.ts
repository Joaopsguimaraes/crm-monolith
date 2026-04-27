import { Inject, Injectable } from '@nestjs/common';
import type { UserRepository } from '../../users/application/ports/user-repository.port';
import { USER_REPOSITORY } from '../../users/application/ports/user-repository.token';
import type { Customer } from '../domain/customer';
import { CustomerApplicationError } from './errors';
import { customerAddressInputFactory } from './customer-address-input.factory';
import { customerInputNormalizer } from './customer-input-normalizer';
import { customerOwnerSummary } from './customer-owner-summary';
import type { CustomerRepository } from './ports/customer-repository.port';
import { CUSTOMER_REPOSITORY } from './ports/customer-repository.token';

type UpdateCustomerInput = {
  name: string;
  email: string;
  ownerId: string;
  avatarUrl?: string | null;
  linkedInUrl?: string | null;
  instagramUrl?: string | null;
  website?: string | null;
  phone?: string | null;
  contact?: string | null;
  addresses?: {
    id?: string;
    street?: string | null;
    number?: string | null;
    city: string;
    state: string;
    country?: string | null;
    postalCode?: string | null;
    complement?: string | null;
  }[];
};

@Injectable()
export class UpdateCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    customerId: string,
    input: UpdateCustomerInput,
  ): Promise<{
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

    const ownerId = customerInputNormalizer.requiredString(input.ownerId, 'Customer owner');
    const owner = await this.resolveOwner(ownerId);
    const email = customerInputNormalizer.email(input.email);
    const existingCustomer = await this.customerRepository.findByEmail(email);

    if (existingCustomer && existingCustomer.id !== customer.id) {
      throw CustomerApplicationError.duplicateEmail(email);
    }

    this.updateCustomer(customer, input, ownerId, email);
    const savedCustomer = await this.customerRepository.save(customer);

    return {
      customer: savedCustomer,
      owner: customerOwnerSummary.fromUser(owner),
    };
  }

  private async resolveOwner(nextOwnerId: string) {
    const owner = await this.userRepository.findById(nextOwnerId);

    if (!owner) {
      throw CustomerApplicationError.missingOwner(nextOwnerId);
    }

    return owner;
  }

  private updateCustomer(
    customer: Customer,
    input: UpdateCustomerInput,
    ownerId: string,
    email: string,
  ): void {
    try {
      customer.update({
        name: customerInputNormalizer.requiredString(input.name, 'Customer name'),
        email,
        ownerId,
        avatarUrl: customerInputNormalizer.optionalUrl(input.avatarUrl),
        linkedInUrl: customerInputNormalizer.optionalUrl(input.linkedInUrl),
        instagramUrl: customerInputNormalizer.optionalUrl(input.instagramUrl),
        website: customerInputNormalizer.optionalUrl(input.website),
        phone: customerInputNormalizer.phone(input.phone),
        contact: customerInputNormalizer.contact(input.contact),
        addresses: customerAddressInputFactory.fromInput(customer.id, input.addresses),
      });
    } catch (error) {
      if (error instanceof Error) {
        throw CustomerApplicationError.invalidInput(error.message);
      }

      throw error;
    }
  }
}
