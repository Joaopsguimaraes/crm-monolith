import { Email } from './email.vo';

export type UserProps = {
  id: string;
  name: string;
  email: Email;
  createdAt: Date;
  updatedAt: Date;
};

export class User {
  private constructor(private readonly props: UserProps) {}

  static create(input: { id: string; name: string; email: string; now?: Date }): User {
    const now = input.now ?? new Date();
    const name = input.name.trim();

    if (name.length === 0) {
      throw new Error('User name is required');
    }

    return new User({
      id: input.id,
      name,
      email: Email.create(input.email),
      createdAt: now,
      updatedAt: now,
    });
  }

  static restore(props: UserProps): User {
    return new User(props);
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): Email {
    return this.props.email;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
