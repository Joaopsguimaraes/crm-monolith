import type { User } from '../../users/domain/user';

export const customerOwnerSummary = {
  fromUser(user: User): {
    id: string;
    name: string;
    email: string;
  } {
    return {
      id: user.id,
      name: user.name,
      email: user.email.value,
    };
  },
};
