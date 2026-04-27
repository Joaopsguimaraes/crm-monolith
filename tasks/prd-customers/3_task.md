# Task 3.0: Implement Customers API use cases and validation

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Implement the Customers application layer and validation contracts. The deliverable is a complete
set of use cases and Zod-backed DTO schemas for create, update, detail, search, and logical delete
behavior.

<requirements>
- Create and update must require `name`, `email`, and `ownerId`.
- Create and update must verify that `ownerId` refers to an existing user.
- Search must support `search`, `status`, `page`, and `pageSize`.
- Search must default to active customers only.
- Search must match name, email, and phone.
- Deactivate must set `isActive=false` and must not delete the row physically.
- Email must be trimmed and lowercased.
- All strings must be trimmed, and empty optional strings must be stored as `null`.
- Optional profile and website URLs must be validated as URLs.
- Duplicate email should return a conflict if email uniqueness is enforced for the MVP.
</requirements>

## Subtasks

- [x] 3.1 Define create, update, search query, address, and response schemas/DTOs for Customers.
- [x] 3.2 Implement normalization helpers for email, optional strings, URL fields, phone, contact,
  and address fields.
- [x] 3.3 Implement `CreateCustomerUseCase` with required fields, owner verification, duplicate
  email handling, address validation, and active default.
- [x] 3.4 Implement `UpdateCustomerUseCase` with customer lookup, owner verification when needed,
  full editable payload handling, and address collection replacement.
- [x] 3.5 Implement `GetCustomerUseCase` with missing-customer error mapping.
- [x] 3.6 Implement `SearchCustomersUseCase` with default active status, pagination defaults,
  page-size cap, and repository search input mapping.
- [x] 3.7 Implement `DeactivateCustomerUseCase` that persists `isActive=false` and is idempotent
  for already inactive records when appropriate.
- [x] 3.8 Add use-case tests with in-memory repository doubles for owner missing, customer missing,
  duplicate email, search defaults, address requirements, and deactivation.

## Implementation Details

Follow `techspec.md` sections `Core Interfaces`, `DTO/Zod validation`, `Integration Points`, and
`Testing Approach`. Keep validation at the API boundary and preserve domain validation so invalid
state cannot be constructed from tests or future callers.

## Success Criteria

- All customer use cases are callable without controller dependencies.
- Owner-missing submissions fail predictably before persistence.
- Search defaults to active customers and passes status/search/page parameters to the repository.
- Deactivation never removes customer data.
- Unit tests cover successful and failing paths for each use case.

## Relevant Files

- `apps/api/src/modules/customers/application/create-customer.use-case.ts`
- `apps/api/src/modules/customers/application/update-customer.use-case.ts`
- `apps/api/src/modules/customers/application/get-customer.use-case.ts`
- `apps/api/src/modules/customers/application/search-customers.use-case.ts`
- `apps/api/src/modules/customers/application/deactivate-customer.use-case.ts`
- `apps/api/src/modules/customers/presentation/customer.dto.ts`
- `apps/api/src/modules/customers/application/*.spec.ts`
- `apps/api/src/common/pipes/zod-validation.pipe.ts`
