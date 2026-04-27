import { z } from 'zod';

const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => (value.length === 0 ? null : value))
    .optional()
    .nullable();

const optionalUrl = (maxLength: number, message: string) =>
  optionalTrimmedString(maxLength).refine(
    (value) => value === null || value === undefined || z.string().url().safeParse(value).success,
    message,
  );

const customerStatusFilterSchema = z.enum(['active', 'inactive', 'all']).default('active');

const customerOwnerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
});

const customerAddressSchema = z.object({
  id: z.string().uuid().optional(),
  street: optionalTrimmedString(160),
  number: optionalTrimmedString(40),
  city: z.string().trim().min(1, 'City is required').max(120, 'City is too long'),
  state: z.string().trim().min(1, 'State is required').max(120, 'State is too long'),
  country: optionalTrimmedString(120),
  postalCode: optionalTrimmedString(40),
  complement: optionalTrimmedString(160),
});

const customerFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(160, 'Name is too long'),
  email: z
    .string()
    .trim()
    .email('Use a valid email')
    .max(180, 'Email is too long')
    .transform((email) => email.toLowerCase()),
  ownerId: z.string().trim().uuid('Select an owner'),
  avatarUrl: optionalUrl(500, 'Use a valid avatar URL'),
  linkedInUrl: optionalUrl(500, 'Use a valid LinkedIn URL'),
  instagramUrl: optionalUrl(500, 'Use a valid Instagram URL'),
  website: optionalUrl(500, 'Use a valid website URL'),
  phone: optionalTrimmedString(40),
  contact: optionalTrimmedString(5000),
  addresses: z.array(customerAddressSchema).default([]),
});

const customerSearchQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .optional(),
  status: customerStatusFilterSchema,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const customerSummarySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string().nullable(),
  owner: customerOwnerSchema,
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const customerDetailSchema = customerSummarySchema.extend({
  avatarUrl: z.string().nullable(),
  linkedInUrl: z.string().nullable(),
  instagramUrl: z.string().nullable(),
  website: z.string().nullable(),
  contact: z.string().nullable(),
  addresses: z.array(customerAddressSchema.extend({ id: z.string().uuid() })),
});

const customersListResponseSchema = z.object({
  items: z.array(customerSummarySchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
});

const ownerOptionsQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const ownerOptionsResponseSchema = z.array(customerOwnerSchema);

export const customerSchemas = {
  customerAddressSchema,
  customerDetailSchema,
  customerFormSchema,
  customerOwnerSchema,
  customerSearchQuerySchema,
  customerStatusFilterSchema,
  customerSummarySchema,
  customersListResponseSchema,
  ownerOptionsQuerySchema,
  ownerOptionsResponseSchema,
};
