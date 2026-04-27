import { z } from 'zod';
import { customerAddressSchema } from './customer-address.schema';

const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => (value.length === 0 ? null : value))
    .optional()
    .nullable();

const optionalUrl = (maxLength: number) =>
  optionalTrimmedString(maxLength).refine(
    (value) => value === null || value === undefined || z.string().url().safeParse(value).success,
    'Invalid URL',
  );

export const createCustomerSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z
    .string()
    .trim()
    .email()
    .max(180)
    .transform((email) => email.toLowerCase()),
  ownerId: z.string().trim().uuid(),
  avatarUrl: optionalUrl(500),
  linkedInUrl: optionalUrl(500),
  instagramUrl: optionalUrl(500),
  website: optionalUrl(500),
  phone: optionalTrimmedString(40),
  contact: optionalTrimmedString(5000),
  addresses: z.array(customerAddressSchema).default([]),
});
