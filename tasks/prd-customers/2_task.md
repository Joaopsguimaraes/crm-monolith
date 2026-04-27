# Task 2.0: Implement Customers API domain and persistence model

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Create the Customers API domain and TypeORM persistence foundation. The deliverable is a new
`CustomersModule` structure with customer and address domain objects, repository port, TypeORM
entities, mapper, and persistence repository ready for use cases.

<requirements>
- Customers must support required `name`, `email`, and `ownerId`.
- Customers must support optional `avatarUrl`, LinkedIn URL, Instagram URL, website, phone, and
  free-form contact.
- Customers must support multiple addresses.
- Each address must require `city` and `state`; all other address fields are optional.
- Deletion must be logical through `isActive`, with no physical row removal for customer records.
- Every customer must have `createdAt` and `updatedAt`.
- Persist owner as a many-to-one relation to the existing user entity.
- Persist addresses in a separate `customer_addresses` table with a many-to-one relation to
  customers.
</requirements>

## Subtasks

- [x] 2.1 Create the `apps/api/src/modules/customers` folder structure matching the existing users
      module layering.
- [x] 2.2 Implement `Customer` domain behavior for creation, required fields, active default,
      updates, address replacement, and deactivation.
- [x] 2.3 Implement `CustomerAddress` domain behavior with required `city` and `state` validation.
- [x] 2.4 Add customer application errors for missing customer, missing owner, duplicate email, and
      invalid domain input.
- [x] 2.5 Define the `CustomerRepository` port with `findById`, `findByEmail`, `search`, and `save`.
- [x] 2.6 Add `CustomerOrmEntity` with core fields, owner relation, `is_active`, and audit columns.
- [x] 2.7 Add `CustomerAddressOrmEntity` with customer relation, required city/state, and optional
      address fields.
- [x] 2.8 Implement the TypeORM mapper between domain objects and ORM entities, including owner
      summary fields and address collections.
- [x] 2.9 Implement the TypeORM customer repository with save, detail lookup, email lookup, and
      paginated search with status filtering.
- [x] 2.10 Add focused domain and mapper tests for trimming, defaults, deactivation, address
      validation, and relation mapping.

## Implementation Details

Follow `techspec.md` sections `Data Models`, `Core Interfaces`, `Technical Considerations`, and
`Relevant Files`. Current TypeORM `synchronize: true` is acceptable for this local MVP, but keep the
entity definitions explicit so migrations can replace synchronization later.

## Success Criteria

- Customer and address domain objects enforce all required MVP fields.
- Optional string fields are normalized consistently so empty values do not persist as meaningful
  data.
- TypeORM entities match the table and relation design in the tech spec.
- Repository search can represent `active`, `inactive`, and `all` status filters.
- Domain and mapper tests cover the highest-risk validation and persistence mapping behavior.

## Relevant Files

- `apps/api/src/modules/customers/domain/customer.ts`
- `apps/api/src/modules/customers/domain/customer-address.ts`
- `apps/api/src/modules/customers/application/errors.ts`
- `apps/api/src/modules/customers/application/ports/customer-repository.port.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/customer.orm-entity.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/customer-address.orm-entity.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/customer.mapper.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/typeorm-customer.repository.ts`
