import { describe, expect, it } from 'vitest';
import { customerSchemas } from './customer.schemas';

const ownerId = '22d9f721-ef4c-44fb-b106-927e7db8348d';
const customerId = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';
const addressId = 'f85f959a-0d77-4ec6-8a68-0bb2321663b7';

describe('customerSchemas.customerFormSchema', () => {
  it('requires name, email, and ownerId', () => {
    const result = customerSchemas.customerFormSchema.safeParse({
      name: '',
      email: 'not-an-email',
      ownerId: '',
    });

    expect(result.success).toBe(false);
  });

  it('requires city and state for each address', () => {
    const result = customerSchemas.customerFormSchema.safeParse({
      name: 'Acme',
      email: 'sales@acme.example',
      ownerId,
      addresses: [{ city: 'Sao Paulo', state: '' }],
    });

    expect(result.success).toBe(false);
  });

  it('normalizes optional empty strings and validates social URLs when provided', () => {
    const result = customerSchemas.customerFormSchema.safeParse({
      name: ' Acme ',
      email: 'SALES@ACME.EXAMPLE',
      ownerId,
      linkedInUrl: 'https://www.linkedin.com/company/acme',
      instagramUrl: '',
      website: 'https://acme.example',
      addresses: [{ city: ' Sao Paulo ', state: ' SP ' }],
    });

    expect(result.success).toBe(true);

    if (!result.success) {
      return;
    }

    expect(result.data).toMatchObject({
      name: 'Acme',
      email: 'sales@acme.example',
      instagramUrl: null,
      addresses: [{ city: 'Sao Paulo', state: 'SP' }],
    });
  });

  it('rejects invalid optional URLs', () => {
    const result = customerSchemas.customerFormSchema.safeParse({
      name: 'Acme',
      email: 'sales@acme.example',
      ownerId,
      linkedInUrl: 'linkedin/acme',
    });

    expect(result.success).toBe(false);
  });
});

describe('customerSchemas.customerSearchQuerySchema', () => {
  it('defaults to active customers and supports inactive and all filters', () => {
    expect(customerSchemas.customerSearchQuerySchema.parse({})).toMatchObject({
      status: 'active',
      page: 1,
      pageSize: 20,
    });

    expect(customerSchemas.customerSearchQuerySchema.parse({ status: 'inactive' }).status).toBe(
      'inactive',
    );
    expect(customerSchemas.customerSearchQuerySchema.parse({ status: 'all' }).status).toBe('all');
  });
});

describe('customerSchemas.customerDetailSchema', () => {
  it('parses customer detail API responses with addresses', () => {
    const result = customerSchemas.customerDetailSchema.parse({
      id: customerId,
      name: 'Acme',
      email: 'sales@acme.example',
      phone: '+55 11 99999-9999',
      owner: {
        id: ownerId,
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      },
      avatarUrl: null,
      linkedInUrl: null,
      instagramUrl: null,
      website: 'https://acme.example',
      contact: null,
      isActive: true,
      addresses: [
        {
          id: addressId,
          street: null,
          number: null,
          city: 'Sao Paulo',
          state: 'SP',
          country: null,
          postalCode: null,
          complement: null,
        },
      ],
      createdAt: '2026-04-25T13:00:00.000Z',
      updatedAt: '2026-04-25T13:00:00.000Z',
    });

    expect(result.addresses).toHaveLength(1);
    expect(result.owner.id).toBe(ownerId);
  });
});
