import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z
    .string()
    .trim()
    .email()
    .max(180)
    .transform((email) => email.toLowerCase()),
});
