import { describe, expect, it } from 'vitest';
import { createCustomerSchema } from './create-customer.schema';
import { searchCustomersQuerySchema } from './search-customers-query.schema';

describe('customer DTO schemas', () => {
  it('normalizes create payload strings and empty optional fields', () => {
    const payload = createCustomerSchema.parse({
      name: ' Acme Inc ',
      email: ' SALES@ACME.EXAMPLE.COM ',
      ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      avatarUrl: '',
      website: 'https://acme.example.com',
      phone: ' +55 11 99999-9999 ',
      addresses: [
        {
          street: '',
          city: ' Sao Paulo ',
          state: ' SP ',
        },
      ],
    });

    expect(payload.name).toBe('Acme Inc');
    expect(payload.email).toBe('sales@acme.example.com');
    expect(payload.avatarUrl).toBeNull();
    expect(payload.website).toBe('https://acme.example.com');
    expect(payload.phone).toBe('+55 11 99999-9999');
    expect(payload.addresses[0]?.street).toBeNull();
    expect(payload.addresses[0]?.city).toBe('Sao Paulo');
  });

  it('validates optional profile and website URLs', () => {
    const result = createCustomerSchema.safeParse({
      name: 'Acme Inc',
      email: 'sales@acme.example.com',
      ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      website: 'not-a-url',
    });

    expect(result.success).toBe(false);
  });

  it('validates required customer and address fields', () => {
    expect(
      createCustomerSchema.safeParse({
        name: '',
        email: 'sales@acme.example.com',
        ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      }).success,
    ).toBe(false);
    expect(
      createCustomerSchema.safeParse({
        name: 'Acme Inc',
        email: 'not-an-email',
        ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      }).success,
    ).toBe(false);
    expect(
      createCustomerSchema.safeParse({
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: 'not-a-uuid',
      }).success,
    ).toBe(false);
    expect(
      createCustomerSchema.safeParse({
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
        addresses: [
          {
            city: '',
            state: 'SP',
          },
        ],
      }).success,
    ).toBe(false);
    expect(
      createCustomerSchema.safeParse({
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
        addresses: [
          {
            city: 'Sao Paulo',
            state: '',
          },
        ],
      }).success,
    ).toBe(false);
  });

  it('normalizes search query filters', () => {
    const payload = searchCustomersQuerySchema.parse({
      search: ' acme ',
      status: 'inactive',
      page: '2',
      pageSize: '50',
    });

    expect(payload).toEqual({
      search: 'acme',
      status: 'inactive',
      page: 2,
      pageSize: 50,
    });
  });

  it('rejects invalid search query filters', () => {
    expect(searchCustomersQuerySchema.safeParse({ status: 'archived' }).success).toBe(false);
    expect(searchCustomersQuerySchema.safeParse({ page: '0' }).success).toBe(false);
    expect(searchCustomersQuerySchema.safeParse({ pageSize: '101' }).success).toBe(false);
  });
});
