import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { customerSchemas } from '../model/customer.schemas';
import type { CustomerModel } from '../model/customer.types';
import { customerQueryKeys } from '../services/customer-query-keys';
import { customersApi } from '../services/customers-api';

export function useCustomersListViewModel(input: Partial<CustomerModel['SearchQuery']> = {}) {
  const initialQuery = customerSchemas.customerSearchQuerySchema.parse(input);
  const [search, setSearchValue] = useState(initialQuery.search ?? '');
  const [status, setStatusValue] = useState<CustomerModel['StatusFilter']>(initialQuery.status);
  const [page, setPageValue] = useState(initialQuery.page);
  const [pageSize, setPageSizeValue] = useState(initialQuery.pageSize);

  const query = useMemo(
    () =>
      customerSchemas.customerSearchQuerySchema.parse({
        search,
        status,
        page,
        pageSize,
      }),
    [page, pageSize, search, status],
  );

  const customersQuery = useQuery({
    queryKey: customerQueryKeys.list(query),
    queryFn: () => customersApi.listCustomers(query),
  });

  const setSearch = useCallback((value: string) => {
    setSearchValue(value);
    setPageValue(1);
  }, []);

  const setStatus = useCallback((value: CustomerModel['StatusFilter']) => {
    setStatusValue(value);
    setPageValue(1);
  }, []);

  const setPageSize = useCallback((value: number) => {
    setPageSizeValue(value);
    setPageValue(1);
  }, []);

  return useMemo(
    () => ({
      customers: customersQuery.data?.items ?? [],
      error: customersQuery.error,
      isEmpty: customersQuery.isSuccess && customersQuery.data.items.length === 0,
      isError: customersQuery.isError,
      isLoading: customersQuery.isLoading,
      isFetching: customersQuery.isFetching,
      page: customersQuery.data?.page ?? query.page,
      pageSize: customersQuery.data?.pageSize ?? query.pageSize,
      query,
      search,
      setPage: setPageValue,
      setPageSize,
      setSearch,
      setStatus,
      status,
      total: customersQuery.data?.total ?? 0,
    }),
    [
      customersQuery.data,
      customersQuery.error,
      customersQuery.isError,
      customersQuery.isFetching,
      customersQuery.isLoading,
      customersQuery.isSuccess,
      query,
      search,
      setPageSize,
      setSearch,
      setStatus,
      status,
    ],
  );
}
