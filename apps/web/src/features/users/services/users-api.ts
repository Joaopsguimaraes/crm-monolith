import { httpClient } from '@/shared/api/http-client';
import { type CreateUserFormValues, type User, userSchema } from '../model/user.schemas';

export async function createUser(input: CreateUserFormValues): Promise<User> {
  const response = await httpClient<unknown>('/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });

  return userSchema.parse(response);
}
