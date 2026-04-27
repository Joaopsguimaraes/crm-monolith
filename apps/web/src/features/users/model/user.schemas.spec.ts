import { describe, expect, it } from 'vitest';
import { createUserFormSchema } from './user.schemas';

describe('createUserFormSchema', () => {
  it('trims user name and accepts a valid email', () => {
    const result = createUserFormSchema.parse({ name: ' Ada ', email: 'ada@example.com' });

    expect(result.name).toBe('Ada');
    expect(result.email).toBe('ada@example.com');
  });
});
