import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { usersApi } from '../../users/services/users-api';
import { customerSchemas } from '../model/customer.schemas';
import type { CustomerModel } from '../model/customer.types';
import { customerQueryKeys } from '../services/customer-query-keys';

export function useOwnerOptionsViewModel(input: Partial<CustomerModel['OwnerOptionsQuery']> = {}) {
  const query = customerSchemas.ownerOptionsQuerySchema.parse(input);
  const ownerOptionsQuery = useQuery({
    queryKey: customerQueryKeys.ownerOptions(query),
    queryFn: () => usersApi.listOwnerOptions(query),
  });

  return useMemo(
    () => ({
      error: ownerOptionsQuery.error,
      isError: ownerOptionsQuery.isError,
      isLoading: ownerOptionsQuery.isLoading,
      options: ownerOptionsQuery.data ?? [],
    }),
    [
      ownerOptionsQuery.data,
      ownerOptionsQuery.error,
      ownerOptionsQuery.isError,
      ownerOptionsQuery.isLoading,
    ],
  );
}
