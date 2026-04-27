import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_HOST: z.string().default('localhost'),
  DATABASE_PORT: z.coerce.number().int().positive().default(5432),
  DATABASE_USER: z.string().default('crm'),
  DATABASE_PASSWORD: z.string().default('crm'),
  DATABASE_NAME: z.string().default('crm'),
});

export const env = envSchema.parse(process.env);
