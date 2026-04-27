import { afterEach, describe, expect, it, vi } from 'vitest';
import { customersApi } from './customers-api';

const ownerId = '22d9f721-ef4c-44fb-b106-927e7db8348d';
const customerId = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';
const addressId = 'f85f959a-0d77-4ec6-8a68-0bb2321663b7';

const customerDetailResponse = {
  id: customerId,
  name: 'Acme',
  email: 'sales@acme.example',
  phone: null,
  owner: {
    id: ownerId,
    name: 'Ada Lovelace',
    email: 'ada@example.com',
  },
  avatarUrl: null,
  linkedInUrl: null,
  instagramUrl: null,
  website: null,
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
};

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  });
}

describe('customersApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lists customers with search, status, and pagination query parameters', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        items: [customerDetailResponse],
        total: 1,
        page: 2,
        pageSize: 10,
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await customersApi.listCustomers({
      search: 'Acme',
      status: 'all',
      page: 2,
      pageSize: 10,
    });
    const requestUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));

    expect(requestUrl.pathname).toBe('/customers');
    expect(requestUrl.searchParams.get('search')).toBe('Acme');
    expect(requestUrl.searchParams.get('status')).toBe('all');
    expect(requestUrl.searchParams.get('page')).toBe('2');
    expect(requestUrl.searchParams.get('pageSize')).toBe('10');
    expect(result.items[0]?.id).toBe(customerId);
  });

  it('creates customers through POST /customers', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(customerDetailResponse));
    vi.stubGlobal('fetch', fetchMock);

    const result = await customersApi.createCustomer({
      name: 'Acme',
      email: 'sales@acme.example',
      ownerId,
      addresses: [{ city: 'Sao Paulo', state: 'SP' }],
    });
    const requestInit = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    const requestBody = requestInit?.body;

    expect(requestInit?.method).toBe('POST');
    expect(typeof requestBody).toBe('string');
    expect(JSON.parse(typeof requestBody === 'string' ? requestBody : '')).toMatchObject({
      name: 'Acme',
      email: 'sales@acme.example',
      ownerId,
    });
    expect(result.id).toBe(customerId);
  });

  it('loads, updates, and deactivates a customer through the documented endpoints', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(customerDetailResponse))
      .mockResolvedValueOnce(jsonResponse(customerDetailResponse))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(customersApi.getCustomer(customerId)).resolves.toMatchObject({ id: customerId });
    await expect(
      customersApi.updateCustomer({
        customerId,
        values: {
          name: 'Acme',
          email: 'sales@acme.example',
          ownerId,
          addresses: [{ id: addressId, city: 'Sao Paulo', state: 'SP' }],
        },
      }),
    ).resolves.toMatchObject({ id: customerId });
    await expect(customersApi.deactivateCustomer(customerId)).resolves.toBeUndefined();

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      `http://localhost:3000/customers/${customerId}`,
    );
    expect((fetchMock.mock.calls[1]?.[1] as RequestInit | undefined)?.method).toBe('PATCH');
    expect((fetchMock.mock.calls[2]?.[1] as RequestInit | undefined)?.method).toBe('DELETE');
  });
});
