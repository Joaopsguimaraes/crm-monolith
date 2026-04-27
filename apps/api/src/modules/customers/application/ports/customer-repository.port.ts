import type { Customer } from '../../domain/customer';

export type CustomerRepository = {
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  search(input: {
    search?: string;
    status?: 'active' | 'inactive' | 'all';
    page?: number;
    pageSize?: number;
  }): Promise<{
    items: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      owner: {
        id: string;
        name: string;
        email: string;
      };
      isActive: boolean;
      createdAt: Date;
      updatedAt: Date;
    }[];
    total: number;
    page: number;
    pageSize: number;
  }>;
  save(customer: Customer): Promise<Customer>;
};
