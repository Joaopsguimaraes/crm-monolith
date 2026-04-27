import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateCustomerUseCase } from '../application/create-customer.use-case';
import { DeactivateCustomerUseCase } from '../application/deactivate-customer.use-case';
import { CustomerApplicationError } from '../application/errors';
import { GetCustomerUseCase } from '../application/get-customer.use-case';
import { SearchCustomersUseCase } from '../application/search-customers.use-case';
import { UpdateCustomerUseCase } from '../application/update-customer.use-case';
import { Customer } from '../domain/customer';
import { CustomerAddress } from '../domain/customer-address';
import { CustomersController } from './customers.controller';

describe('CustomersController', () => {
  let controller: CustomersController;
  let createCustomerUseCase: UseCaseMock;
  let updateCustomerUseCase: UseCaseMock;
  let getCustomerUseCase: UseCaseMock;
  let searchCustomersUseCase: UseCaseMock;
  let deactivateCustomerUseCase: UseCaseMock;

  beforeEach(async () => {
    createCustomerUseCase = { execute: vi.fn() };
    updateCustomerUseCase = { execute: vi.fn() };
    getCustomerUseCase = { execute: vi.fn() };
    searchCustomersUseCase = { execute: vi.fn() };
    deactivateCustomerUseCase = { execute: vi.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        { provide: CreateCustomerUseCase, useValue: createCustomerUseCase },
        { provide: UpdateCustomerUseCase, useValue: updateCustomerUseCase },
        { provide: GetCustomerUseCase, useValue: getCustomerUseCase },
        { provide: SearchCustomersUseCase, useValue: searchCustomersUseCase },
        { provide: DeactivateCustomerUseCase, useValue: deactivateCustomerUseCase },
        {
          provide: CustomersController,
          useFactory: (
            createUseCase: CreateCustomerUseCase,
            updateUseCase: UpdateCustomerUseCase,
            getUseCase: GetCustomerUseCase,
            searchUseCase: SearchCustomersUseCase,
            deactivateUseCase: DeactivateCustomerUseCase,
          ) =>
            new CustomersController(
              createUseCase,
              updateUseCase,
              getUseCase,
              searchUseCase,
              deactivateUseCase,
            ),
          inject: [
            CreateCustomerUseCase,
            UpdateCustomerUseCase,
            GetCustomerUseCase,
            SearchCustomersUseCase,
            DeactivateCustomerUseCase,
          ],
        },
      ],
    }).compile();

    controller = moduleRef.get(CustomersController);
  });

  it('creates a customer and maps the detail response contract', async () => {
    const customer = createCustomer();
    createCustomerUseCase.execute.mockResolvedValue({
      customer,
      owner: ownerSummary,
    });
    const body = {
      name: 'Acme Inc',
      email: 'sales@acme.example.com',
      ownerId: ownerSummary.id,
      addresses: [
        {
          city: 'Sao Paulo',
          state: 'SP',
        },
      ],
    };

    const response = await controller.create(body);

    expect(createCustomerUseCase.execute).toHaveBeenCalledWith(body);
    expect(response).toMatchObject({
      id: customer.id,
      name: 'Acme Inc',
      email: 'sales@acme.example.com',
      owner: ownerSummary,
      isActive: true,
      addresses: [
        {
          id: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7',
          city: 'Sao Paulo',
          state: 'SP',
        },
      ],
    });
    expect(response.createdAt).toBe('2026-04-25T13:00:00.000Z');
    expect(response.updatedAt).toBe('2026-04-25T13:00:00.000Z');
  });

  it('lists customers with the active default query contract', async () => {
    searchCustomersUseCase.execute.mockResolvedValue({
      items: [createCustomerSearchItem({ isActive: true })],
      total: 1,
      page: 1,
      pageSize: 20,
    });

    const response = await controller.list({});

    expect(searchCustomersUseCase.execute).toHaveBeenCalledWith({});
    expect(response).toEqual({
      items: [
        {
          id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
          name: 'Acme Inc',
          email: 'sales@acme.example.com',
          phone: '+55 11 99999-9999',
          owner: ownerSummary,
          isActive: true,
          createdAt: '2026-04-25T13:00:00.000Z',
          updatedAt: '2026-04-25T13:00:00.000Z',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    });
  });

  it('passes inactive list filters to the search use case', async () => {
    searchCustomersUseCase.execute.mockResolvedValue({
      items: [createCustomerSearchItem({ isActive: false })],
      total: 1,
      page: 2,
      pageSize: 10,
    });
    const query = {
      search: 'acme',
      status: 'inactive' as const,
      page: 2,
      pageSize: 10,
    };

    const response = await controller.list(query);

    expect(searchCustomersUseCase.execute).toHaveBeenCalledWith(query);
    expect(response.items[0]?.isActive).toBe(false);
  });

  it('returns customer detail by id', async () => {
    const customer = createCustomer();
    getCustomerUseCase.execute.mockResolvedValue({
      customer,
      owner: ownerSummary,
    });

    const response = await controller.findById(customer.id);

    expect(getCustomerUseCase.execute).toHaveBeenCalledWith(customer.id);
    expect(response.id).toBe(customer.id);
    expect(response.owner).toEqual(ownerSummary);
  });

  it('updates a customer and maps the updated detail contract', async () => {
    const customer = createCustomer({ name: 'Acme Holdings', email: 'contact@acme.example.com' });
    updateCustomerUseCase.execute.mockResolvedValue({
      customer,
      owner: ownerSummary,
    });
    const body = {
      name: 'Acme Holdings',
      email: 'contact@acme.example.com',
      ownerId: ownerSummary.id,
      addresses: [],
    };

    const response = await controller.update(customer.id, body);

    expect(updateCustomerUseCase.execute).toHaveBeenCalledWith(customer.id, body);
    expect(response.name).toBe('Acme Holdings');
    expect(response.email).toBe('contact@acme.example.com');
  });

  it('logically deletes a customer through the deactivate use case', async () => {
    const customer = createCustomer();
    deactivateCustomerUseCase.execute.mockResolvedValue(customer);

    await controller.deactivate(customer.id);

    expect(deactivateCustomerUseCase.execute).toHaveBeenCalledWith(customer.id);
  });

  it('maps unknown owner errors to bad requests', async () => {
    createCustomerUseCase.execute.mockRejectedValue(
      CustomerApplicationError.missingOwner(ownerSummary.id),
    );

    await expect(
      controller.create({
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: ownerSummary.id,
        addresses: [],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('maps missing customer errors to not found responses', async () => {
    getCustomerUseCase.execute.mockRejectedValue(
      CustomerApplicationError.missingCustomer('d3d77ead-0f4f-404d-9c34-23df7777cb16'),
    );

    await expect(
      controller.findById('d3d77ead-0f4f-404d-9c34-23df7777cb16'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('maps duplicated emails to conflict responses', async () => {
    updateCustomerUseCase.execute.mockRejectedValue(
      CustomerApplicationError.duplicateEmail('sales@acme.example.com'),
    );

    await expect(
      controller.update('d3d77ead-0f4f-404d-9c34-23df7777cb16', {
        name: 'Acme Inc',
        email: 'sales@acme.example.com',
        ownerId: ownerSummary.id,
        addresses: [],
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});

type UseCaseMock = {
  execute: ReturnType<typeof vi.fn>;
};

const ownerSummary = {
  id: '22d9f721-ef4c-44fb-b106-927e7db8348d',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
};

const createCustomer = (
  overrides: Partial<{
    name: string;
    email: string;
  }> = {},
): Customer =>
  Customer.create({
    id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
    name: overrides.name ?? 'Acme Inc',
    email: overrides.email ?? 'sales@acme.example.com',
    ownerId: ownerSummary.id,
    phone: '+55 11 99999-9999',
    addresses: [
      CustomerAddress.create({
        id: 'f85f959a-0d77-4ec6-8a68-0bb2321663b7',
        customerId: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
        city: 'Sao Paulo',
        state: 'SP',
      }),
    ],
    now: new Date('2026-04-25T13:00:00.000Z'),
  });

const createCustomerSearchItem = (input: { isActive: boolean }) => ({
  id: 'd3d77ead-0f4f-404d-9c34-23df7777cb16',
  name: 'Acme Inc',
  email: 'sales@acme.example.com',
  phone: '+55 11 99999-9999',
  owner: ownerSummary,
  isActive: input.isActive,
  createdAt: new Date('2026-04-25T13:00:00.000Z'),
  updatedAt: new Date('2026-04-25T13:00:00.000Z'),
});
