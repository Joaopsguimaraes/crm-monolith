import { describe, expect, it } from 'vitest';
import { Customer } from './customer';
import { CustomerAddress } from './customer-address';

describe('Customer', () => {
  it('normalizes required and optional fields on creation', () => {
    const now = new Date('2026-04-25T13:00:00.000Z');
    const customer = Customer.create({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      name: '  Acme Inc  ',
      email: '  SALES@ACME.COM  ',
      ownerId: '  22d9f721-ef4c-44fb-b106-927e7db8348d  ',
      avatarUrl: '   ',
      website: ' https://acme.example.com ',
      phone: '',
      now,
    });

    expect(customer.name).toBe('Acme Inc');
    expect(customer.email).toBe('sales@acme.com');
    expect(customer.ownerId).toBe('22d9f721-ef4c-44fb-b106-927e7db8348d');
    expect(customer.avatarUrl).toBeNull();
    expect(customer.website).toBe('https://acme.example.com');
    expect(customer.phone).toBeNull();
    expect(customer.isActive).toBe(true);
    expect(customer.createdAt).toBe(now);
    expect(customer.updatedAt).toBe(now);
  });

  it('replaces addresses using the customer id', () => {
    const customer = Customer.create({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      name: 'Acme Inc',
      email: 'sales@acme.com',
      ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      addresses: [
        CustomerAddress.create({
          id: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7',
          customerId: 'temporary-customer-id',
          city: '  Sao Paulo ',
          state: ' SP ',
          complement: '',
        }),
      ],
    });

    expect(customer.addresses).toHaveLength(1);
    expect(customer.addresses[0]?.customerId).toBe(customer.id);
    expect(customer.addresses[0]?.city).toBe('Sao Paulo');
    expect(customer.addresses[0]?.state).toBe('SP');
    expect(customer.addresses[0]?.complement).toBeNull();
  });

  it('deactivates without removing customer data', () => {
    const customer = Customer.create({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      name: 'Acme Inc',
      email: 'sales@acme.com',
      ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
    });
    const deactivatedAt = new Date('2026-04-26T13:00:00.000Z');

    customer.deactivate(deactivatedAt);

    expect(customer.isActive).toBe(false);
    expect(customer.name).toBe('Acme Inc');
    expect(customer.updatedAt).toBe(deactivatedAt);
  });

  it.each([
    {
      field: 'name',
      input: {
        name: ' ',
        email: 'sales@acme.com',
        ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      },
      message: 'Customer name is required',
    },
    {
      field: 'email',
      input: {
        name: 'Acme Inc',
        email: ' ',
        ownerId: '22d9f721-ef4c-44fb-b106-927e7db8348d',
      },
      message: 'Customer email is required',
    },
    {
      field: 'ownerId',
      input: {
        name: 'Acme Inc',
        email: 'sales@acme.com',
        ownerId: ' ',
      },
      message: 'Customer owner is required',
    },
  ])('rejects missing required customer $field', ({ input, message }) => {
    expect(() =>
      Customer.create({
        id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
        ...input,
      }),
    ).toThrow(message);
  });
});

describe('CustomerAddress', () => {
  it('requires city and state', () => {
    expect(() =>
      CustomerAddress.create({
        id: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7',
        customerId: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
        city: ' ',
        state: 'SP',
      }),
    ).toThrow('Customer address city is required');

    expect(() =>
      CustomerAddress.create({
        id: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7',
        customerId: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
        city: 'Sao Paulo',
        state: ' ',
      }),
    ).toThrow('Customer address state is required');
  });
});
