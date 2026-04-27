import { describe, expect, it } from 'vitest';
import { User } from '../../users/domain/user';
import { Customer } from '../domain/customer';
import { CreateCustomerUseCase } from './create-customer.use-case';
import { DeactivateCustomerUseCase } from './deactivate-customer.use-case';
import { GetCustomerUseCase } from './get-customer.use-case';
import type { CustomerRepository } from './ports/customer-repository.port';
import { SearchCustomersUseCase } from './search-customers.use-case';
import { UpdateCustomerUseCase } from './update-customer.use-case';

describe('Customer use cases', () => {
  it('creates a customer with owner verification, normalized fields, and addresses', async () => {
    const repositories = createRepositories();
    const useCase = new CreateCustomerUseCase(repositories.customers, repositories.users);

    const result = await useCase.execute({
      name: '  Acme Inc  ',
      email: '  SALES@ACME.EXAMPLE.COM  ',
      ownerId: repositories.owner.id,
      website: '   ',
      phone: ' +55 11 99999-9999 ',
      addresses: [
        {
          city: ' Sao Paulo ',
          state: ' SP ',
          complement: '',
        },
      ],
    });

    expect(result.customer.name).toBe('Acme Inc');
    expect(result.customer.email).toBe('sales@acme.example.com');
    expect(result.customer.website).toBeNull();
    expect(result.customer.phone).toBe('+55 11 99999-9999');
    expect(result.customer.isActive).toBe(true);
    expect(result.customer.addresses[0]?.city).toBe('Sao Paulo');
    expect(result.customer.addresses[0]?.complement).toBeNull();
    expect(result.owner).toEqual({
      id: repositories.owner.id,
      name: repositories.owner.name,
      email: repositories.owner.email.value,
    });
  });

  it('rejects create when owner is missing before persistence', async () => {
    const repositories = createRepositories({ includeOwner: false });
    const useCase = new CreateCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute({
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: repositories.owner.id,
      }),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_OWNER_NOT_FOUND',
    });
    expect(repositories.savedCustomers).toHaveLength(0);
  });

  it('rejects duplicated customer emails', async () => {
    const repositories = createRepositories();
    const existingCustomer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    await repositories.customers.save(existingCustomer);

    const useCase = new CreateCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute({
        name: 'Acme Inc',
        email: ' SALES@ACME.EXAMPLE.COM ',
        ownerId: repositories.owner.id,
      }),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_EMAIL_ALREADY_EXISTS',
    });
  });

  it('rejects invalid addresses in use cases', async () => {
    const repositories = createRepositories();
    const useCase = new CreateCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute({
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: repositories.owner.id,
        addresses: [
          {
            city: ' ',
            state: 'SP',
          },
        ],
      }),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_INVALID_INPUT',
    });
  });

  it('updates editable customer fields, changed owner, and address collection', async () => {
    const repositories = createRepositories();
    const nextOwner = User.create({
      id: '0633c73d-566d-42be-b0ff-62ea6bfbe782',
      name: 'Grace Hopper',
      email: 'grace@example.com',
    });
    repositories.usersById.set(nextOwner.id, nextOwner);
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    await repositories.customers.save(customer);

    const useCase = new UpdateCustomerUseCase(repositories.customers, repositories.users);
    const result = await useCase.execute(customer.id, {
      name: ' Acme Holdings ',
      email: 'contact@acme.example.com',
      ownerId: nextOwner.id,
      linkedInUrl: '',
      addresses: [
        {
          city: 'Rio de Janeiro',
          state: 'RJ',
        },
      ],
    });

    expect(result.customer.name).toBe('Acme Holdings');
    expect(result.customer.email).toBe('contact@acme.example.com');
    expect(result.customer.ownerId).toBe(nextOwner.id);
    expect(result.customer.linkedInUrl).toBeNull();
    expect(result.customer.addresses).toHaveLength(1);
    expect(result.customer.addresses[0]?.state).toBe('RJ');
    expect(result.owner.id).toBe(nextOwner.id);
  });

  it('rejects update when customer is missing', async () => {
    const repositories = createRepositories();
    const useCase = new UpdateCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute('d3d77ead-0f4f-404d-9c34-23df7777cb16', {
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: repositories.owner.id,
      }),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_NOT_FOUND',
    });
  });

  it('rejects update when the submitted owner does not exist', async () => {
    const repositories = createRepositories();
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    await repositories.customers.save(customer);
    repositories.savedCustomers.splice(0);

    const useCase = new UpdateCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute(customer.id, {
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: '0633c73d-566d-42be-b0ff-62ea6bfbe782',
      }),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_OWNER_NOT_FOUND',
    });
    expect(repositories.savedCustomers).toHaveLength(0);
  });

  it('rejects update when another customer already uses the email', async () => {
    const repositories = createRepositories();
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    const otherCustomer = createCustomer({
      id: '50a2129a-e502-42c2-a578-cc617e8cbfbf',
      ownerId: repositories.owner.id,
      email: 'billing@acme.example.com',
    });
    await repositories.customers.save(customer);
    await repositories.customers.save(otherCustomer);

    const useCase = new UpdateCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute(customer.id, {
        name: 'Acme Inc',
        email: 'billing@acme.example.com',
        ownerId: repositories.owner.id,
      }),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_EMAIL_ALREADY_EXISTS',
    });
  });

  it('maps missing customer on detail lookup', async () => {
    const repositories = createRepositories();
    const useCase = new GetCustomerUseCase(repositories.customers, repositories.users);

    await expect(
      useCase.execute('d3d77ead-0f4f-404d-9c34-23df7777cb16'),
    ).rejects.toMatchObject({
      code: 'CUSTOMER_NOT_FOUND',
    });
  });

  it('returns customer detail with owner summary', async () => {
    const repositories = createRepositories();
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    await repositories.customers.save(customer);

    const useCase = new GetCustomerUseCase(repositories.customers, repositories.users);
    const result = await useCase.execute(customer.id);

    expect(result.customer.id).toBe(customer.id);
    expect(result.owner).toEqual({
      id: repositories.owner.id,
      name: repositories.owner.name,
      email: repositories.owner.email.value,
    });
  });

  it('rejects detail lookup when the persisted owner is missing', async () => {
    const repositories = createRepositories();
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: '0633c73d-566d-42be-b0ff-62ea6bfbe782',
      email: 'sales@acme.example.com',
    });
    await repositories.customers.save(customer);

    const useCase = new GetCustomerUseCase(repositories.customers, repositories.users);

    await expect(useCase.execute(customer.id)).rejects.toMatchObject({
      code: 'CUSTOMER_OWNER_NOT_FOUND',
    });
  });

  it('defaults search to active customers and caps pagination', async () => {
    const repositories = createRepositories();
    const useCase = new SearchCustomersUseCase(repositories.customers);

    await useCase.execute({
      search: ' acme ',
      page: 0,
      pageSize: 500,
    });

    expect(repositories.searchInputs[0]).toEqual({
      search: 'acme',
      status: 'active',
      page: 1,
      pageSize: 100,
    });
  });

  it('passes explicit search status and pagination parameters to the repository', async () => {
    const repositories = createRepositories();
    const useCase = new SearchCustomersUseCase(repositories.customers);

    await useCase.execute({
      search: ' acme ',
      status: 'inactive',
      page: 3,
      pageSize: 10,
    });

    expect(repositories.searchInputs[0]).toEqual({
      search: 'acme',
      status: 'inactive',
      page: 3,
      pageSize: 10,
    });
  });

  it('deactivates customers without deleting records', async () => {
    const repositories = createRepositories();
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    await repositories.customers.save(customer);

    const useCase = new DeactivateCustomerUseCase(repositories.customers);
    const deactivatedCustomer = await useCase.execute(customer.id);

    expect(deactivatedCustomer.isActive).toBe(false);
    expect(await repositories.customers.findById(customer.id)).not.toBeNull();
    expect(repositories.deletedCustomerIds).toHaveLength(0);
  });

  it('treats deactivation of already inactive customers as idempotent', async () => {
    const repositories = createRepositories();
    const customer = createCustomer({
      id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
      ownerId: repositories.owner.id,
      email: 'sales@acme.example.com',
    });
    customer.deactivate(new Date('2026-04-25T13:00:00.000Z'));
    await repositories.customers.save(customer);
    repositories.savedCustomers.splice(0);

    const useCase = new DeactivateCustomerUseCase(repositories.customers);
    const deactivatedCustomer = await useCase.execute(customer.id);

    expect(deactivatedCustomer.isActive).toBe(false);
    expect(repositories.savedCustomers).toHaveLength(0);
  });

  it('rejects deactivation when customer is missing', async () => {
    const repositories = createRepositories();
    const useCase = new DeactivateCustomerUseCase(repositories.customers);

    await expect(useCase.execute('d3d77ead-0f4f-404d-9c34-23df7777cb16')).rejects.toMatchObject({
      code: 'CUSTOMER_NOT_FOUND',
    });
  });
});

const createRepositories = (options: { includeOwner?: boolean } = {}) => {
  const includeOwner = options.includeOwner ?? true;
  const owner = User.create({
    id: '22d9f721-ef4c-44fb-b106-927e7db8348d',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
  });
  const usersById = new Map<string, User>(includeOwner ? [[owner.id, owner]] : []);
  const customersById = new Map<string, Customer>();
  const savedCustomers: Customer[] = [];
  const deletedCustomerIds: string[] = [];
  const searchInputs: Parameters<CustomerRepository['search']>[0][] = [];

  const customers: CustomerRepository = {
    findById: (id) => Promise.resolve(customersById.get(id) ?? null),
    findByEmail: (email) => {
      const normalizedEmail = email.trim().toLowerCase();
      const customer =
        Array.from(customersById.values()).find((item) => item.email === normalizedEmail) ?? null;

      return Promise.resolve(customer);
    },
    search: (input) => {
      searchInputs.push(input);

      return Promise.resolve({
        items: [],
        total: 0,
        page: input.page ?? 1,
        pageSize: input.pageSize ?? 20,
      });
    },
    save: (customer) => {
      customersById.set(customer.id, customer);
      savedCustomers.push(customer);

      return Promise.resolve(customer);
    },
  };

  const users = {
    findById: (id: string) => Promise.resolve(usersById.get(id) ?? null),
    findByEmail: (email: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const user =
        Array.from(usersById.values()).find((item) => item.email.value === normalizedEmail) ?? null;

      return Promise.resolve(user);
    },
    list: () => Promise.resolve(Array.from(usersById.values())),
    save: (user: User) => {
      usersById.set(user.id, user);
      return Promise.resolve(user);
    },
  };

  return {
    customers,
    users,
    owner,
    usersById,
    savedCustomers,
    deletedCustomerIds,
    searchInputs,
  };
};

const createCustomer = (input: { id: string; ownerId: string; email: string }): Customer =>
  Customer.create({
    id: input.id,
    name: 'Acme Inc',
    email: input.email,
    ownerId: input.ownerId,
  });
