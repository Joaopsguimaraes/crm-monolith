export const customerInputNormalizer = {
  requiredString(value: string, fieldName: string): string {
    const normalized = value.trim();

    if (normalized.length === 0) {
      throw new Error(`${fieldName} is required`);
    }

    return normalized;
  },

  email(value: string): string {
    return this.requiredString(value, 'Customer email').toLowerCase();
  },

  optionalString(value?: string | null): string | null {
    const normalized = value?.trim();

    if (!normalized) {
      return null;
    }

    return normalized;
  },

  optionalUrl(value?: string | null): string | null {
    return this.optionalString(value);
  },

  phone(value?: string | null): string | null {
    return this.optionalString(value);
  },

  contact(value?: string | null): string | null {
    return this.optionalString(value);
  },

  addressField(value?: string | null): string | null {
    return this.optionalString(value);
  },
};
