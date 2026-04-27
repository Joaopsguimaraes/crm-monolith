# Task 1.0: Extend Users owner lookup and list support

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Add the UsersModule capabilities required by Customers owner selection and owner validation. The
deliverable is a narrow owner lookup/list contract backed by the existing users repository and a
minimal `GET /users` endpoint that returns internal users for a customer owner combobox.

<requirements>
- Owner is required for every customer and must represent an existing internal user.
- Owner selection must use a list of existing users.
- Keep customer use cases dependent on a narrow owner lookup capability rather than TypeORM user
  entities.
- `GET /users` must support optional `search` and `limit` query parameters.
- The owner option response must expose only the fields needed by the web owner selector: `id`,
  `name`, and `email`.
- Do not implement advanced permissions or authentication as part of this MVP.
</requirements>

## Subtasks

- [x] 1.1 Review the existing users domain, repository port, repository implementation, controller,
  and module exports.
- [x] 1.2 Extend the users repository port with a list/search method suitable for owner selection.
- [x] 1.3 Implement owner lookup/list behavior in the TypeORM user repository with a conservative
  default limit and search by name/email.
- [x] 1.4 Add a user list use case or equivalent application-layer method for `GET /users`.
- [x] 1.5 Add a small owner option response DTO or reuse the existing user DTO only if it does not
  expose unnecessary fields.
- [x] 1.6 Add `GET /users` to `UsersController` with Zod query validation for `search` and `limit`.
- [x] 1.7 Export the users repository/owner lookup provider from `UsersModule` so `CustomersModule`
  can validate submitted `ownerId` values.
- [x] 1.8 Add or update tests for user listing, search, limit handling, and existing user lookup.

## Implementation Details

Follow the owner lookup design in `techspec.md` sections `Core Interfaces`, `API Endpoints`, and
`Development Sequencing`. Reuse the existing users module layering and avoid importing TypeORM
entities directly into future customer use cases.

## Success Criteria

- `GET /users` returns a bounded list of user options with `id`, `name`, and `email`.
- User list search filters by name or email without breaking existing create/get user behavior.
- `UsersModule` exposes the owner lookup dependency needed by `CustomersModule`.
- Invalid query parameters are rejected through the existing Zod validation flow.
- Focused tests cover owner list/search behavior and continue to pass for existing user use cases.

## Relevant Files

- `apps/api/src/modules/users/users.module.ts`
- `apps/api/src/modules/users/application/ports/user-repository.port.ts`
- `apps/api/src/modules/users/application/get-user.use-case.ts`
- `apps/api/src/modules/users/infra/persistence/typeorm/typeorm-user.repository.ts`
- `apps/api/src/modules/users/presentation/users.controller.ts`
- `apps/api/src/modules/users/presentation/user.dto.ts`
- `apps/api/src/modules/users/application/*.spec.ts`
