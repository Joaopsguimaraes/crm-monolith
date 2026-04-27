import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { customerQueryKeys } from '../services/customer-query-keys';
import { customersApi } from '../services/customers-api';

export function useCustomerDetailViewModel(customerId: string | undefined) {
  const customerQuery = useQuery({
    enabled: customerId !== undefined && customerId.length > 0,
    queryKey:
      customerId === undefined ? customerQueryKeys.details() : customerQueryKeys.detail(customerId),
    queryFn: () => customersApi.getCustomer(customerId ?? ''),
  });

  return useMemo(
    () => ({
      customer: customerQuery.data,
      error: customerQuery.error,
      isError: customerQuery.isError,
      isLoading: customerQuery.isLoading,
      isFetching: customerQuery.isFetching,
      isEmpty: !customerQuery.isLoading && customerQuery.data === undefined,
    }),
    [
      customerQuery.data,
      customerQuery.error,
      customerQuery.isError,
      customerQuery.isFetching,
      customerQuery.isLoading,
    ],
  );
}
