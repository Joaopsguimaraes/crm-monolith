import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { customerQueryKeys } from '../services/customer-query-keys';
import { customersApi } from '../services/customers-api';

export function useDeactivateCustomerViewModel() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: customersApi.deactivateCustomer,
    onSuccess: async (_result, customerId) => {
      await queryClient.invalidateQueries({ queryKey: customerQueryKeys.lists() });
      await queryClient.invalidateQueries({ queryKey: customerQueryKeys.detail(customerId) });
    },
  });

  return useMemo(
    () => ({
      deactivate: mutation.mutate,
      deactivateAsync: mutation.mutateAsync,
      error: mutation.error,
      isDeactivating: mutation.isPending,
      isSuccess: mutation.isSuccess,
    }),
    [mutation.error, mutation.isPending, mutation.isSuccess, mutation.mutate, mutation.mutateAsync],
  );
}
