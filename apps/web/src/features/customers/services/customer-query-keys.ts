import type { CustomerModel } from '../model/customer.types';

const normalizeSearchQuery = (query: CustomerModel['SearchQuery']) => ({
  search: query.search,
  status: query.status,
  page: query.page,
  pageSize: query.pageSize,
});

const normalizeOwnerOptionsQuery = (query: CustomerModel['OwnerOptionsQuery']) => ({
  search: query.search,
  limit: query.limit,
});

export const customerQueryKeys = {
  all: ['customers'] as const,
  lists: () => [...customerQueryKeys.all, 'list'] as const,
  list: (query: CustomerModel['SearchQuery']) =>
    [...customerQueryKeys.lists(), normalizeSearchQuery(query)] as const,
  details: () => [...customerQueryKeys.all, 'detail'] as const,
  detail: (customerId: string) => [...customerQueryKeys.details(), customerId] as const,
  mutations: () => [...customerQueryKeys.all, 'mutation'] as const,
  createMutation: () => [...customerQueryKeys.mutations(), 'create'] as const,
  updateMutation: (customerId: string) =>
    [...customerQueryKeys.mutations(), 'update', customerId] as const,
  deactivateMutation: (customerId: string) =>
    [...customerQueryKeys.mutations(), 'deactivate', customerId] as const,
  ownerOptionsRoot: () => [...customerQueryKeys.all, 'owner-options'] as const,
  ownerOptions: (query: CustomerModel['OwnerOptionsQuery']) =>
    [...customerQueryKeys.ownerOptionsRoot(), normalizeOwnerOptionsQuery(query)] as const,
};
