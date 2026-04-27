# Technical Specification: Customers

## Executive Summary

Implement Customers as a new vertical feature in both workspaces: a NestJS `CustomersModule`
following the existing users module layering, and a React feature under `apps/web/src/features`.
The API owns validation, persistence, owner verification, active/inactive behavior, and address
normalization. The web owns list/search/filter/detail/form workflows using Zod schemas, TanStack
Query, TanStack Router, React Hook Form, and existing shadcn/ui primitives.

The MVP should keep permissions simple because advanced permissions are out of scope and the
repository currently has no auth module. Customer endpoints should be structured so route guards can
be added later without changing contracts. Owner selection requires extending the users module with a
lightweight user list endpoint for internal-user selection.

## System Architecture

### Component Overview

- `CustomersModule` (`apps/api/src/modules/customers`) contains domain entity, application use
  cases, repository port, TypeORM persistence, DTOs, and controller.
- `UsersModule` remains owner source of truth. It must expose owner lookup capability and a minimal
  `GET /users` list endpoint for web selection.
- `CustomerOrmEntity` persists customer core fields and a many-to-one `owner` relation to
  `UserOrmEntity`.
- `CustomerAddressOrmEntity` persists multiple addresses per customer with a many-to-one customer
  relation and cascade insert/update through the customer repository.
- Web `features/customers` owns schemas, API client functions, query keys, view-model hooks, and
  views for list, detail, create/edit form, status filtering, search, and deactivate action.
- Router adds customer routes and should replace the scaffold-style home experience with the usable
  CRM customer workflow.

High-level flow: user searches/lists customers in the web app, the API filters active customers by
default, returns owner summary and addresses when needed, and mutations validate owner existence
before saving. Deactivation updates `isActive=false`; no customer rows are physically deleted.

## Implementation Design

### Core Interfaces

```ts
export type CustomerRepository = {
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  search(input: CustomerSearchInput): Promise<CustomerSearchResult>;
  save(customer: Customer): Promise<Customer>;
};
```

```ts
export type OwnerLookup = {
  findById(id: string): Promise<User | null>;
  list(input: { search?: string; limit?: number }): Promise<User[]>;
};
```

Primary use cases:

- `CreateCustomerUseCase`: validates duplicate email if uniqueness is required for MVP, verifies
  `ownerId`, creates domain customer with active status.
- `UpdateCustomerUseCase`: loads customer, validates required fields, verifies changed owner,
  replaces address collection from submitted payload.
- `GetCustomerUseCase`: returns detail view including owner and addresses.
- `SearchCustomersUseCase`: supports `search`, `status`, pagination, and default active-only filter.
- `DeactivateCustomerUseCase`: sets `isActive=false` and persists.

### Data Models

API domain shape:

```ts
export type CustomerProps = {
  id: string;
  name: string;
  email: string;
  ownerId: string;
  avatarUrl?: string | null;
  linkedInUrl?: string | null;
  instagramUrl?: string | null;
  website?: string | null;
  phone?: string | null;
  contact?: string | null;
  isActive: boolean;
  addresses: CustomerAddress[];
  createdAt: Date;
  updatedAt: Date;
};
```

```ts
export type CustomerAddressProps = {
  id: string;
  customerId: string;
  street?: string | null;
  number?: string | null;
  city: string;
  state: string;
  country?: string | null;
  postalCode?: string | null;
  complement?: string | null;
};
```

Database entities:

- `customers`: `id uuid pk`, `name varchar(160)`, `email varchar(180)`, `owner_id uuid fk users.id`,
  optional `avatar_url`, `linkedin_url`, `instagram_url`, `website`, `phone varchar(40)`,
  `contact text`, `is_active boolean default true`, `created_at`, `updated_at`.
- `customer_addresses`: `id uuid pk`, `customer_id uuid fk customers.id on delete cascade`,
  optional street/number/country/postal_code/complement, required `city varchar(120)`,
  `state varchar(120)`.
- Indexes: `customers(owner_id)`, `customers(is_active)`, lower-case searchable indexes for
  `name`, `email`, and `phone` when migrations replace `synchronize`.

DTO/Zod validation:

- Required customer fields: `name`, `email`, `ownerId`.
- Required address fields: `city`, `state`.
- Normalize email with trim/lowercase. Trim all strings. Store empty optional strings as `null`.
- Bound lengths in API and web schemas; use URL validation for optional profile/website URLs.

### API Endpoints

- `GET /customers`
  - Query: `search?: string`, `status?: active|inactive|all`, `page?: number`, `pageSize?: number`.
  - Default: `status=active`, `page=1`, conservative `pageSize` cap.
  - Response: paginated customer summaries with `id`, `name`, `email`, `phone`, owner summary,
    `isActive`, `createdAt`, `updatedAt`.
- `POST /customers`
  - Body: create customer payload with optional addresses.
  - Response: created detail DTO.
- `GET /customers/:id`
  - Response: customer detail with optional fields, owner summary, and addresses.
- `PATCH /customers/:id`
  - Body: full editable customer payload for MVP. Address collection replacement is acceptable.
  - Response: updated detail DTO.
- `DELETE /customers/:id`
  - Logical delete only. Sets `isActive=false`.
  - Response: `204 No Content` or deactivated summary; prefer `204` for a delete-shaped endpoint.
- `GET /users`
  - Query: `search?: string`, `limit?: number`.
  - Response: `UserResponseDto[]` or a smaller `UserOptionResponseDto` with `id`, `name`, `email`.
  - Purpose: owner select/combobox only.

## Integration Points

There are no external services in the MVP. Internal integration is limited to the users module for
owner validation and selection. `CustomersModule` should import `UsersModule` and depend on a narrow
owner lookup port rather than TypeORM user entities inside customer use cases.

Failure handling:

- Unknown owner: `400 Bad Request` or `404 Not Found`; prefer `400` on create/update because the
  submitted payload is invalid.
- Missing customer: `404 Not Found`.
- Duplicate customer email, if enforced: `409 Conflict`.
- Invalid query/body fields: existing `ZodValidationPipe` format.

## Testing Approach

### Unit Tests

- Customer domain creation trims strings, requires name/email/owner, requires city/state for each
  address, defaults `isActive=true`, and deactivates without deleting.
- Create/update use cases verify owner existence and map owner-missing/duplicate-email errors.
- Search use case defaults to active customers and passes status/search/page parameters to the
  repository.
- Web schemas validate required fields, optional URLs, active-status filter, and address arrays.
- Customer view-model hooks call expected API functions and invalidate relevant TanStack Query keys.

### Integration Tests

- API controller tests with `@nestjs/testing` for create, list active default, list inactive filter,
  detail, update, and logical delete.
- Repository tests should cover TypeORM relation mapping only if a test database pattern is added;
  otherwise keep repository behavior thin and covered through mapper/unit tests.
- Web component tests for customer form validation, owner select loading state, search/filter UI,
  and deactivate confirmation behavior.

## Development Sequencing

### Build Order

1. Extend `UsersModule` with owner lookup/list support because customer create/edit depends on it.
2. Add API customer domain, DTOs, errors, use cases, repository port, TypeORM entities, mapper, and
   module wiring.
3. Add customer controller endpoints and register customer entities in `AppModule`.
4. Add API unit/controller tests for validation, owner checks, search defaults, and deactivation.
5. Add web customer schemas, services, query keys, and view-model hooks.
6. Build customer list/detail/create/edit UI with existing shadcn/ui components.
7. Add web tests and run `yarn test`, `yarn typecheck`, and `yarn lint`.

### Technical Dependencies

- Local Postgres via `docker compose up -d postgres`.
- Current TypeORM config uses `synchronize: true`; this is acceptable for the local MVP scaffold but
  must be replaced by migrations before production rollout.
- No auth/authorization module exists yet. This spec assumes app-level access control will be added
  separately; do not implement advanced permissions in the Customers MVP.

## Monitoring and Observability

The repository does not currently expose Prometheus metrics or Grafana dashboard wiring. For MVP,
emit structured NestJS logs at use-case/controller boundaries for create, update, deactivate, and
unexpected repository errors without logging full sensitive payloads.

When metrics infrastructure exists, add counters for `customers_created_total`,
`customers_updated_total`, `customers_deactivated_total`, and `customers_search_total`, plus an API
latency histogram by route/status. The primary adoption metric from the PRD maps to the created
customer counter and/or daily count query on `customers.created_at`.

## Technical Considerations

### Key Decisions

- Use a dedicated customer module instead of expanding users because customers are CRM entities while
  users are internal owners.
- Keep deletion as `DELETE /customers/:id` backed by `isActive=false` to match user expectations
  while preserving operational history.
- Store addresses in a separate table to support multiple addresses without JSON querying trade-offs.
- Return owner summaries with customers to avoid extra web round trips in list/detail views.
- Add `GET /users` for owner selection instead of hard-coding owners or duplicating users in the
  customer feature.

### Known Risks

- Email uniqueness is not specified. If product expects duplicates across business contexts, remove
  duplicate checks and database uniqueness for customer email. Default recommendation: enforce unique
  normalized email in MVP to reduce accidental duplicate records.
- Without auth, "authorized users only" cannot be fully enforced. Keep endpoint boundaries ready for
  guards and avoid over-building permissions now.
- Replacing address collections on edit is simple but can lose stable address IDs if the UI does not
  preserve them. Include address IDs in edit DTOs if stable identity matters.
- `synchronize: true` can hide schema drift. Introduce migrations before production data is used.

### Standards Compliance

- Conformidade com Padrões:
- Repository guidelines: TypeScript only, Yarn workspace commands, no edits to generated `dist/`,
  Prettier defaults, strict ESLint, focused single-export files.
- API standards observed from existing code: NestJS modules, Zod validation pipe, Swagger DTOs,
  TypeORM repositories, application ports/use cases, Vitest tests near code.
- Web standards observed from existing code: feature folders, Zod schemas, TanStack Query,
  TanStack Router, React Hook Form, shadcn/ui primitives, behavior-focused tests.
- Security guidance: no `.env` changes or committed secrets; treat contact/address/social data as
  sensitive in logs and UI contracts.

### Relevant Files

- `tasks/prd-customers/prd.md`
- `docs_team/templates/techspec-template.md`
- `apps/api/src/app.module.ts`
- `apps/api/src/common/pipes/zod-validation.pipe.ts`
- `apps/api/src/modules/users/users.module.ts`
- `apps/api/src/modules/users/application/ports/user-repository.port.ts`
- `apps/api/src/modules/users/presentation/users.controller.ts`
- `apps/api/src/modules/users/infra/persistence/typeorm/user.orm-entity.ts`
- `apps/api/src/modules/customers/domain/customer.ts`
- `apps/api/src/modules/customers/domain/customer-address.ts`
- `apps/api/src/modules/customers/application/*.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/*.ts`
- `apps/api/src/modules/customers/presentation/*.ts`
- `apps/web/src/app/router.tsx`
- `apps/web/src/routes/customers-route.tsx`
- `apps/web/src/routes/customer-detail-route.tsx`
- `apps/web/src/features/customers/model/customer.schemas.ts`
- `apps/web/src/features/customers/services/customers-api.ts`
- `apps/web/src/features/customers/view-model/*.ts`
- `apps/web/src/features/customers/views/*.tsx`
