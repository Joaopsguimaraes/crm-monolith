import type { Email } from './email.vo';

export type UserProps = {
  id: string;
  name: string;
  email: Email;
  createdAt: Date;
  updatedAt: Date;
};
