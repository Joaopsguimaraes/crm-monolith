import { describe, expect, it } from 'vitest';
import { Customer } from '../../../domain/customer';
import { CustomerAddress } from '../../../domain/customer-address';
import { UserOrmEntity } from '../../../../users/infra/persistence/typeorm/user.orm-entity';
import { CustomerAddressOrmEntity } from './customer-address.orm-entity';
import { CustomerMapper } from './customer.mapper';
import { CustomerOrmEntity } from './customer.orm-entity';

describe('CustomerMapper', () => {
  it('maps a domain customer to persistence with owner and address relations', () => {
    const customer = Customer.create({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      name: 'Acme Inc',
      email: 'sales@acme.com',
      ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      avatarUrl: 'https://cdn.example.com/acme.png',
      linkedInUrl: 'https://www.linkedin.com/company/acme',
      instagramUrl: 'https://www.instagram.com/acme',
      website: 'https://acme.example.com',
      phone: '+55 11 99999-9999',
      contact: 'Main contact: Grace Hopper',
      addresses: [
        CustomerAddress.create({
          id: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7',
          customerId: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
          street: 'Avenida Paulista',
          number: '1000',
          city: 'Sao Paulo',
          state: 'SP',
          country: 'Brazil',
          postalCode: '01310-100',
          complement: '10th floor',
        }),
      ],
    });

    const entity = CustomerMapper.toPersistence(customer);
    const addresses = entity.addresses ?? [];

    expect(entity.ownerId).toBe(customer.ownerId);
    expect(entity.owner.id).toBe(customer.ownerId);
    expect(entity.avatarUrl).toBe('https://cdn.example.com/acme.png');
    expect(entity.linkedInUrl).toBe('https://www.linkedin.com/company/acme');
    expect(entity.instagramUrl).toBe('https://www.instagram.com/acme');
    expect(entity.website).toBe('https://acme.example.com');
    expect(entity.phone).toBe('+55 11 99999-9999');
    expect(entity.contact).toBe('Main contact: Grace Hopper');
    expect(entity.isActive).toBe(true);
    expect(entity.createdAt).toBe(customer.createdAt);
    expect(entity.updatedAt).toBe(customer.updatedAt);
    expect(addresses).toHaveLength(1);
    expect(addresses[0]?.customerId).toBe(customer.id);
    expect(addresses[0]?.customer).toBe(entity);
    expect(addresses[0]).toMatchObject({
      street: 'Avenida Paulista',
      number: '1000',
      city: 'Sao Paulo',
      state: 'SP',
      country: 'Brazil',
      postalCode: '01310-100',
      complement: '10th floor',
    });
  });

  it('maps persistence rows back to domain and search summaries', () => {
    const entity = createCustomerEntity();

    const customer = CustomerMapper.toDomain(entity);
    const searchItem = CustomerMapper.toSearchItem(entity);

    expect(customer.id).toBe(entity.id);
    expect(customer.ownerId).toBe(entity.ownerId);
    expect(customer.website).toBe('https://acme.example.com');
    expect(customer.isActive).toBe(true);
    expect(customer.createdAt).toBe(entity.createdAt);
    expect(customer.updatedAt).toBe(entity.updatedAt);
    expect(customer.addresses[0]?.city).toBe('Sao Paulo');
    expect(searchItem.owner).toEqual({
      id: entity.owner.id,
      name: entity.owner.name,
      email: entity.owner.email,
    });
    expect(searchItem.createdAt).toBe(entity.createdAt);
    expect(searchItem.updatedAt).toBe(entity.updatedAt);
  });
});

const createCustomerEntity = (): CustomerOrmEntity => {
  const owner = new UserOrmEntity();
  owner.id = '22d9f721-ef4c-44fb-b106-927e7db8348d';
  owner.name = 'Ada Lovelace';
  owner.email = 'ada@example.com';
  owner.createdAt = new Date('2026-04-25T13:00:00.000Z');
  owner.updatedAt = new Date('2026-04-25T13:00:00.000Z');

  const entity = new CustomerOrmEntity();
  entity.id = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';
  entity.name = 'Acme Inc';
  entity.email = 'sales@acme.com';
  entity.ownerId = owner.id;
  entity.owner = owner;
  entity.avatarUrl = null;
  entity.linkedInUrl = null;
  entity.instagramUrl = null;
  entity.website = 'https://acme.example.com';
  entity.phone = null;
  entity.contact = null;
  entity.isActive = true;
  entity.createdAt = new Date('2026-04-25T13:00:00.000Z');
  entity.updatedAt = new Date('2026-04-25T13:00:00.000Z');

  const address = new CustomerAddressOrmEntity();
  address.id = 'f85f959a-0d77-4ec6-8a68-0bb2321663b7';
  address.customerId = entity.id;
  address.customer = entity;
  address.street = null;
  address.number = null;
  address.city = 'Sao Paulo';
  address.state = 'SP';
  address.country = null;
  address.postalCode = null;
  address.complement = null;
  entity.addresses = [address];

  return entity;
};
