import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { customerSchemas } from '../model/customer.schemas';
import type { CustomerModel } from '../model/customer.types';
import { customerQueryKeys } from '../services/customer-query-keys';
import { customersApi } from '../services/customers-api';

const emptyCustomerFormValues: CustomerModel['FormInput'] = {
  name: '',
  email: '',
  ownerId: '',
  avatarUrl: null,
  linkedInUrl: null,
  instagramUrl: null,
  website: null,
  phone: null,
  contact: null,
  addresses: [],
};

function toFormValues(customer: CustomerModel['Detail']): CustomerModel['FormInput'] {
  return {
    name: customer.name,
    email: customer.email,
    ownerId: customer.owner.id,
    avatarUrl: customer.avatarUrl,
    linkedInUrl: customer.linkedInUrl,
    instagramUrl: customer.instagramUrl,
    website: customer.website,
    phone: customer.phone,
    contact: customer.contact,
    addresses: customer.addresses,
  };
}

export function useCustomerFormViewModel(
  input: {
    customer?: CustomerModel['Detail'];
    customerId?: string;
    onSuccess?: (customer: CustomerModel['Detail']) => void;
  } = {},
) {
  const queryClient = useQueryClient();
  const isEditing = input.customerId !== undefined;
  const form = useForm<CustomerModel['FormInput']>({
    resolver: zodResolver(customerSchemas.customerFormSchema),
    defaultValues:
      input.customer === undefined ? emptyCustomerFormValues : toFormValues(input.customer),
  });

  useEffect(() => {
    if (input.customer !== undefined) {
      form.reset(toFormValues(input.customer));
    }
  }, [form, input.customer]);

  const mutation = useMutation({
    mutationKey:
      input.customerId === undefined
        ? customerQueryKeys.createMutation()
        : customerQueryKeys.updateMutation(input.customerId),
    mutationFn: (values: CustomerModel['FormInput']) =>
      input.customerId === undefined
        ? customersApi.createCustomer(values)
        : customersApi.updateCustomer({ customerId: input.customerId, values }),
    onSuccess: async (customer) => {
      form.reset(toFormValues(customer));
      await queryClient.invalidateQueries({ queryKey: customerQueryKeys.lists() });
      await queryClient.invalidateQueries({ queryKey: customerQueryKeys.detail(customer.id) });
      input.onSuccess?.(customer);
    },
  });

  const submit = form.handleSubmit((values) => {
    mutation.mutate(values);
  });

  return useMemo(
    () => ({
      error: mutation.error,
      form,
      isEditing,
      isSubmitting: mutation.isPending,
      savedCustomer: mutation.data,
      submit,
    }),
    [form, isEditing, mutation.data, mutation.error, mutation.isPending, submit],
  );
}
