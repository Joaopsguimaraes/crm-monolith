# Task 5.0: Add API tests for Customers and owner selection behavior

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Add API test coverage for the complete Customers MVP behavior and the Users owner selection support.
The deliverable is a focused Vitest suite that validates domain behavior, application use cases,
controller contracts, and owner list behavior without requiring production migrations.

<requirements>
- Test customer domain creation, trimming, required fields, address validation, active default, and
  deactivation.
- Test create/update use cases for owner existence and duplicate-email handling if uniqueness is
  enforced.
- Test search use case default active-only behavior and status/search/page parameter mapping.
- Test controller behavior for create, active default list, inactive filter, detail, update, and
  logical delete.
- Test Users owner selection list behavior for search, limit, and response shape.
- Keep tests behavior-focused and compatible with the existing Vitest/NestJS setup.
</requirements>

## Subtasks

- [x] 5.1 Add customer domain tests for required fields, normalization, address city/state
  requirements, active default, and deactivation.
- [x] 5.2 Add mapper tests for customer, owner summary, address, and audit field mapping.
- [x] 5.3 Add use-case tests with repository doubles for create, update, get, search, and
  deactivate.
- [x] 5.4 Add Users owner list tests for query validation, search behavior, limit cap, and response
  shape.
- [x] 5.5 Add Customers controller tests with `@nestjs/testing` for all endpoint contracts.
- [x] 5.6 Verify API error mapping for unknown owner, missing customer, duplicate email, and invalid
  body/query fields.
- [x] 5.7 Run `yarn workspace @crm/api test` and fix failures in the customer/users test scope.
- [x] 5.8 Run `yarn workspace @crm/api typecheck` or the repository-level typecheck if required by
  local scripts.

## Implementation Details

Follow `techspec.md` section `Testing Approach`. Repository tests should stay thin unless a test
database pattern is introduced; prefer domain, mapper, use-case, and controller coverage for the
MVP.

## Success Criteria

- API tests cover every customer endpoint and key failure mode from the PRD/tech spec.
- Owner selection behavior is tested independently from Customers.
- Logical delete is proven to set inactive status and not remove records through the public contract.
- Validation errors are covered for required customer fields, required address fields, invalid URLs,
  and invalid status values.
- API test and typecheck commands pass for the changed workspace.

## Relevant Files

- `apps/api/src/modules/customers/domain/*.spec.ts`
- `apps/api/src/modules/customers/application/*.spec.ts`
- `apps/api/src/modules/customers/infra/persistence/typeorm/*.spec.ts`
- `apps/api/src/modules/customers/presentation/*.spec.ts`
- `apps/api/src/modules/users/application/*.spec.ts`
- `apps/api/src/modules/users/presentation/*.spec.ts`
- `apps/api/package.json`
