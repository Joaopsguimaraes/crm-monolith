export const customerString = {
  required(value: string, fieldName: string): string {
    const normalized = value.trim();

    if (normalized.length === 0) {
      throw new Error(`${fieldName} is required`);
    }

    return normalized;
  },

  optional(value?: string | null): string | null {
    const normalized = value?.trim();

    if (!normalized) {
      return null;
    }

    return normalized;
  },

  email(value: string): string {
    const normalized = value.trim().toLowerCase();

    if (normalized.length === 0) {
      throw new Error('Customer email is required');
    }

    if (!normalized.includes('@')) {
      throw new Error('Customer email is invalid');
    }

    return normalized;
  },
};
