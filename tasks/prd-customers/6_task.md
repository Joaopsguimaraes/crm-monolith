# Task 6.0: Implement web customer schemas, API services, query keys, and view-model hooks

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Create the web data layer for Customers. The deliverable is a `features/customers` model, service,
query key, and view-model hook layer that matches the API contracts and supports list/search/filter,
detail, create, edit, owner selection, and deactivation workflows.

<requirements>
- Web schemas must require `name`, `email`, and `ownerId` for customers.
- Web schemas must require `city` and `state` for each address.
- Optional LinkedIn, Instagram, and website fields must validate as URLs when provided.
- Search must support name, email, and phone through the API `search` parameter.
- Status filter must support `active`, `inactive`, and `all`, with active as the default.
- Owner selection must load users from `GET /users`.
- Mutations must invalidate relevant TanStack Query keys after create, update, and deactivate.
- Keep customer contact, address, and social data out of logs and unnecessary UI state.
</requirements>

## Subtasks

- [ ] 6.1 Create `apps/web/src/features/customers` with `model`, `services`, `view-model`, and
  `views` folders following existing feature conventions.
- [ ] 6.2 Implement Zod schemas and TypeScript types for customer summary, detail, address, owner
  option, create/edit form input, search query, and status filter.
- [ ] 6.3 Implement customer API service functions for list, create, detail, update, and deactivate
  using the shared HTTP client.
- [ ] 6.4 Implement users API support for owner option listing if the existing users service does
  not already expose it.
- [ ] 6.5 Define TanStack Query keys for customer lists, customer details, customer mutations, and
  owner options.
- [ ] 6.6 Implement view-model hooks for customer list/search/filter/pagination, detail loading,
  form submit, owner options, and deactivate action.
- [ ] 6.7 Add schema tests for required fields, optional URL validation, address arrays, status
  filters, and response parsing.
- [ ] 6.8 Add hook/service tests where existing testing patterns support query-client behavior.

## Implementation Details

Follow `techspec.md` sections `Component Overview`, `API Endpoints`, `DTO/Zod validation`, and
`Testing Approach`. Keep route and visual concerns out of the service/model layer so task 7.0 can
compose the UI around these contracts.

## Success Criteria

- Customer schemas parse the documented API responses and reject invalid form inputs.
- Customer service functions use the documented endpoint paths and methods.
- Query keys are stable and granular enough to invalidate list and detail data correctly.
- View-model hooks expose loading, error, empty, pagination, and mutation states needed by the UI.
- Focused schema and hook/service tests pass in the web workspace.

## Relevant Files

- `apps/web/src/features/customers/model/customer.schemas.ts`
- `apps/web/src/features/customers/model/customer.schemas.spec.ts`
- `apps/web/src/features/customers/services/customers-api.ts`
- `apps/web/src/features/customers/services/customers-api.spec.ts`
- `apps/web/src/features/customers/view-model/use-customers-list-view-model.ts`
- `apps/web/src/features/customers/view-model/use-customer-detail-view-model.ts`
- `apps/web/src/features/customers/view-model/use-customer-form-view-model.ts`
- `apps/web/src/features/users/services/users-api.ts`
- `apps/web/src/shared/api/http-client.ts`
