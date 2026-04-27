import { z } from 'zod';
import { USER_LIST_LIMITS } from '../application/ports/user-list-limits';

export const listUsersQuerySchema = z.object({
  search: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().trim().min(1).max(120).optional(),
  ),
  limit: z.coerce.number().int().min(1).max(USER_LIST_LIMITS.max).default(USER_LIST_LIMITS.default),
});
