# Task 4.0: Expose Customers API endpoints and module wiring

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Expose the Customers API through NestJS controllers and register the module with the application.
The deliverable is a working API surface for list, create, detail, update, and logical delete, with
customer entities registered in TypeORM and Swagger-compatible response contracts.

<requirements>
- Add `GET /customers` with `search`, `status`, `page`, and `pageSize` query parameters.
- Add `POST /customers` for customer creation.
- Add `GET /customers/:id` for customer detail.
- Add `PATCH /customers/:id` for full editable customer payload updates.
- Add `DELETE /customers/:id` that performs logical deletion through `isActive=false`.
- Default `GET /customers` to active customers only.
- Return owner summaries with customer list/detail responses.
- Return addresses in customer detail responses.
- Keep endpoint structure ready for future route guards without implementing advanced permissions.
</requirements>

## Subtasks

- [x] 4.1 Create `CustomersController` and wire each route to the matching use case.
- [x] 4.2 Map application errors to HTTP responses: validation errors, missing owner, missing
  customer, and duplicate email.
- [x] 4.3 Add response DTOs for customer summaries, customer details, addresses, owner summary, and
  pagination metadata.
- [x] 4.4 Return `204 No Content` from `DELETE /customers/:id` after successful deactivation.
- [x] 4.5 Create `CustomersModule` with TypeORM entity registration, repository provider, use cases,
  and `UsersModule` import.
- [x] 4.6 Register `CustomersModule` and customer entities in the API app module/configuration used
  by TypeORM.
- [x] 4.7 Add structured NestJS logs for create, update, deactivate, and unexpected repository
  errors without logging full sensitive payloads.
- [x] 4.8 Manually verify endpoint contracts through controller tests or direct local calls once the
  API test harness is available.

## Implementation Details

Follow `techspec.md` sections `API Endpoints`, `Integration Points`, `Monitoring and Observability`,
and `Development Sequencing`. Keep controller logic thin; validation, owner checks, and persistence
rules should remain in schemas/use cases/repositories.

## Success Criteria

- All customer routes are registered and return the documented response shapes.
- Active-only list behavior is the default unless `status=inactive` or `status=all` is provided.
- `DELETE /customers/:id` updates state logically and returns no response body.
- Sensitive customer payloads are not written to logs.
- The module compiles with the existing NestJS module structure.

## Relevant Files

- `apps/api/src/modules/customers/customers.module.ts`
- `apps/api/src/modules/customers/presentation/customers.controller.ts`
- `apps/api/src/modules/customers/presentation/customer.dto.ts`
- `apps/api/src/app.module.ts`
- `apps/api/src/modules/users/users.module.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/customer.orm-entity.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/customer-address.orm-entity.ts`
