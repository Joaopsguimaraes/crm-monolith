# Task 8.0: Add web tests and final validation for Customers MVP

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Add web test coverage and run final repository validation for the Customers MVP. The deliverable is
behavior-focused coverage for schemas, hooks, and UI workflows plus successful test, typecheck, and
lint runs for the affected workspaces.

<requirements>
- Test customer form validation for required customer fields and required address fields.
- Test owner select loading and option selection behavior.
- Test search and status filter UI behavior.
- Test detail view rendering of customer contact, owner, addresses, status, and audit fields.
- Test deactivate confirmation behavior and query invalidation outcome.
- Run `yarn test`, `yarn typecheck`, and `yarn lint` before considering the feature complete.
- Do not include out-of-scope functionality such as CSV import, deduplication automation, social
  integrations, advanced permissions, or detailed change history.
</requirements>

## Subtasks

- [x] 8.1 Add component tests for customer form required fields, optional URL validation, address
      add/remove behavior, and successful submit payload shape.
- [x] 8.2 Add component tests for owner combobox loading, empty, error, and selection states.
- [x] 8.3 Add component tests for customer list search, active default filter, inactive filter, all
      filter, empty state, and row navigation.
- [x] 8.4 Add component tests for customer detail rendering and edit/deactivate actions.
- [x] 8.5 Add tests for deactivate confirmation dialog cancel/confirm behavior.
- [x] 8.6 Run `yarn workspace @crm/web test` and fix failures in customer-related tests.
- [x] 8.7 Run repository-level `yarn test`, `yarn typecheck`, and `yarn lint`.
- [x] 8.8 Document any remaining local setup requirement, such as Postgres via
      `docker compose up -d postgres`, if integration verification needs it.

## Implementation Details

Follow `techspec.md` sections `Testing Approach`, `Development Sequencing`, and `Known Risks`.
Prefer user-observable behavior assertions over implementation details and keep test data free of
real personal or sensitive values.

## Success Criteria

- Web tests cover the main customer workflows and validation behavior from the PRD.
- Deactivate behavior is covered from the user's perspective.
- Repository-level test, typecheck, and lint commands pass or any unavoidable blocker is documented
  with the failing command and reason.
- No out-of-scope customer functionality is introduced during test completion.
- Final implementation remains aligned with the approved task sequence and file structure.

## Relevant Files

- `apps/web/src/features/customers/views/*.spec.tsx`
- `apps/web/src/features/customers/view-model/*.spec.ts`
- `apps/web/src/features/customers/model/customer.schemas.spec.ts`
- `apps/web/src/features/customers/services/customers-api.spec.ts`
- `apps/web/src/routes/*.tsx`
- `apps/web/package.json`
- `package.json`
