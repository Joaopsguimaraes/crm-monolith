export class Email {
  private constructor(public readonly value: string) {}

  static create(value: string): Email {
    const normalized = value.trim().toLowerCase();

    if (!normalized.includes('@')) {
      throw new Error('Invalid email');
    }

    return new Email(normalized);
  }
}
