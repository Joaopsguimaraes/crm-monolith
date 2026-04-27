import { Customer } from '../../../domain/customer';
import { CustomerAddress } from '../../../domain/customer-address';
import { UserOrmEntity } from '../../../../users/infra/persistence/typeorm/user.orm-entity';
import { CustomerAddressOrmEntity } from './customer-address.orm-entity';
import { CustomerOrmEntity } from './customer.orm-entity';

export class CustomerMapper {
  static toDomain(entity: CustomerOrmEntity): Customer {
    return Customer.restore({
      id: entity.id,
      name: entity.name,
      email: entity.email,
      ownerId: entity.ownerId,
      avatarUrl: entity.avatarUrl,
      linkedInUrl: entity.linkedInUrl,
      instagramUrl: entity.instagramUrl,
      website: entity.website,
      phone: entity.phone,
      contact: entity.contact,
      isActive: entity.isActive,
      addresses: (entity.addresses ?? []).map((address) => this.addressToDomain(address)),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toPersistence(customer: Customer): CustomerOrmEntity {
    const entity = new CustomerOrmEntity();
    const owner = new UserOrmEntity();
    owner.id = customer.ownerId;

    entity.id = customer.id;
    entity.name = customer.name;
    entity.email = customer.email;
    entity.ownerId = customer.ownerId;
    entity.owner = owner;
    entity.avatarUrl = customer.avatarUrl;
    entity.linkedInUrl = customer.linkedInUrl;
    entity.instagramUrl = customer.instagramUrl;
    entity.website = customer.website;
    entity.phone = customer.phone;
    entity.contact = customer.contact;
    entity.isActive = customer.isActive;
    entity.createdAt = customer.createdAt;
    entity.updatedAt = customer.updatedAt;
    entity.addresses = customer.addresses.map((address) =>
      this.addressToPersistence(address, entity),
    );

    return entity;
  }

  static toSearchItem(entity: CustomerOrmEntity): {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    owner: {
      id: string;
      name: string;
      email: string;
    };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  } {
    return {
      id: entity.id,
      name: entity.name,
      email: entity.email,
      phone: entity.phone,
      owner: {
        id: entity.owner.id,
        name: entity.owner.name,
        email: entity.owner.email,
      },
      isActive: entity.isActive,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private static addressToDomain(entity: CustomerAddressOrmEntity): CustomerAddress {
    return CustomerAddress.restore({
      id: entity.id,
      customerId: entity.customerId,
      street: entity.street,
      number: entity.number,
      city: entity.city,
      state: entity.state,
      country: entity.country,
      postalCode: entity.postalCode,
      complement: entity.complement,
    });
  }

  private static addressToPersistence(
    address: CustomerAddress,
    customer: CustomerOrmEntity,
  ): CustomerAddressOrmEntity {
    const entity = new CustomerAddressOrmEntity();
    entity.id = address.id;
    entity.customerId = customer.id;
    entity.customer = customer;
    entity.street = address.street;
    entity.number = address.number;
    entity.city = address.city;
    entity.state = address.state;
    entity.country = address.country;
    entity.postalCode = address.postalCode;
    entity.complement = address.complement;
    return entity;
  }
}
