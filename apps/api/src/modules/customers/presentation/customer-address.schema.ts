import { z } from 'zod';

const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => (value.length === 0 ? null : value))
    .optional()
    .nullable();

export const customerAddressSchema = z.object({
  id: z.string().uuid().optional(),
  street: optionalTrimmedString(160),
  number: optionalTrimmedString(40),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  country: optionalTrimmedString(120),
  postalCode: optionalTrimmedString(40),
  complement: optionalTrimmedString(160),
});
