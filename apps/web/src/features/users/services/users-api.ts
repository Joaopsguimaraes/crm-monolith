import { httpClient } from '@/shared/api/http-client';
import { z } from 'zod';
import { type CreateUserFormValues, type User, userSchema } from '../model/user.schemas';

const ownerOptionsQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const ownerOptionSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
});

const ownerOptionsResponseSchema = z.array(ownerOptionSchema);

type OwnerOptionsQuery = z.infer<typeof ownerOptionsQuerySchema>;
type OwnerOption = z.infer<typeof ownerOptionSchema>;

async function createUser(input: CreateUserFormValues): Promise<User> {
  const response = await httpClient<unknown>('/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });

  return userSchema.parse(response);
}

function buildOwnerOptionsPath(query: OwnerOptionsQuery): string {
  const params = new URLSearchParams();

  if (query.search !== undefined) {
    params.set('search', query.search);
  }

  params.set('limit', String(query.limit));

  return `/users?${params.toString()}`;
}

async function listOwnerOptions(input: Partial<OwnerOptionsQuery> = {}): Promise<OwnerOption[]> {
  const query = ownerOptionsQuerySchema.parse(input);
  const response = await httpClient<unknown>(buildOwnerOptionsPath(query));

  return ownerOptionsResponseSchema.parse(response);
}

export const usersApi = {
  createUser,
  listOwnerOptions,
};
