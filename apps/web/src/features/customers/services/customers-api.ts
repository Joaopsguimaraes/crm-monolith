import { httpClient } from '@/shared/api/http-client';
import { customerSchemas } from '../model/customer.schemas';
import type { CustomerModel } from '../model/customer.types';

function buildCustomersPath(query: CustomerModel['SearchQuery']): string {
  const params = new URLSearchParams();

  if (query.search !== undefined) {
    params.set('search', query.search);
  }

  params.set('status', query.status);
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));

  return `/customers?${params.toString()}`;
}

async function listCustomers(
  input: Partial<CustomerModel['SearchQuery']> = {},
): Promise<CustomerModel['ListResponse']> {
  const query = customerSchemas.customerSearchQuerySchema.parse(input);
  const response = await httpClient<unknown>(buildCustomersPath(query));

  return customerSchemas.customersListResponseSchema.parse(response);
}

async function createCustomer(input: CustomerModel['FormInput']): Promise<CustomerModel['Detail']> {
  const payload = customerSchemas.customerFormSchema.parse(input);
  const response = await httpClient<unknown>('/customers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return customerSchemas.customerDetailSchema.parse(response);
}

async function getCustomer(customerId: string): Promise<CustomerModel['Detail']> {
  const response = await httpClient<unknown>(`/customers/${customerId}`);

  return customerSchemas.customerDetailSchema.parse(response);
}

async function updateCustomer(input: {
  customerId: string;
  values: CustomerModel['FormInput'];
}): Promise<CustomerModel['Detail']> {
  const payload = customerSchemas.customerFormSchema.parse(input.values);
  const response = await httpClient<unknown>(`/customers/${input.customerId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

  return customerSchemas.customerDetailSchema.parse(response);
}

async function deactivateCustomer(customerId: string): Promise<void> {
  await httpClient<undefined>(`/customers/${customerId}`, {
    method: 'DELETE',
  });
}

export const customersApi = {
  createCustomer,
  deactivateCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
};
