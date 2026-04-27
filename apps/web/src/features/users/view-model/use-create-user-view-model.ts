import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { createUserFormSchema, type CreateUserFormValues } from '../model/user.schemas';
import { usersApi } from '../services/users-api';

export function useCreateUserViewModel() {
  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });

  const mutation = useMutation({
    mutationFn: usersApi.createUser,
    onSuccess: () => {
      form.reset();
    },
  });

  const submit = form.handleSubmit((values) => {
    mutation.mutate(values);
  });

  return useMemo(
    () => ({
      form,
      submit,
      createdUser: mutation.data,
      error: mutation.error,
      isSubmitting: mutation.isPending,
    }),
    [form, mutation.data, mutation.error, mutation.isPending, submit],
  );
}
