# Task 7.0: Build customer routes, list, detail, create/edit, search, filters, and deactivate UI

<critical>Read the [prd.md](http://prd.md/) and [techspec.md](http://techspec.md/) files in this
folder. If you do not read these files, your task will be invalidated.</critical>

## Overview

Build the usable Customers MVP interface in the React app. The deliverable is a routed customer
workflow with list, search, status filter, detail, create/edit forms, owner selection, multiple
addresses, and deactivate confirmation using existing shadcn/ui primitives.

<requirements>
- Replace the scaffold-style home experience with a usable CRM customer workflow.
- List customers with customer identity, email, owner, and active/inactive status.
- Show active customers by default; inactive customers appear only when selected by status filter.
- Support search from the list UI through the API search parameter.
- Provide customer detail with contact fields, social/website fields, owner, addresses, status, and
  audit fields.
- Provide create and edit forms with required `name`, `email`, and owner fields.
- Provide multiple address editing with required `city` and `state`.
- Provide a deactivate action that clearly communicates the record is retained but no longer active.
- Follow accessibility requirements: labels, associated field errors, keyboard navigation, and
  adequate contrast.
</requirements>

## Subtasks

- [x] 7.1 Add customer routes for list, detail, create, and edit using TanStack Router.
- [x] 7.2 Update `app/router.tsx` to include customer routes and make the customer list the primary
  app workflow.
- [x] 7.3 Build the customer list view with search input, status filter, pagination controls, loading
  state, empty state, error state, and row navigation.
- [x] 7.4 Build customer detail view with owner summary, contact information, social/website links,
  addresses, status badge, audit timestamps, edit action, and deactivate action.
- [x] 7.5 Build customer create/edit form with React Hook Form, Zod resolver, owner combobox,
  optional fields, and dynamic address sections.
- [x] 7.6 Add deactivate confirmation dialog using existing alert-dialog primitives and mutation
  state handling.
- [x] 7.7 Ensure all labels, errors, buttons, keyboard focus states, and responsive layouts meet the
  PRD accessibility expectations.
- [x] 7.8 Run the web app locally and inspect desktop/mobile layouts for overlap, unreadable text,
  broken form states, and route navigation issues.

## Implementation Details

Follow `techspec.md` sections `Component Overview`, `API Endpoints`, `Development Sequencing`, and
`Standards Compliance`. Use existing shadcn/ui components from `apps/web/src/components/ui` and keep
the interface work-focused rather than landing-page styled.

## Success Criteria

- Users can list, search, filter, create, view, edit, and deactivate customers from the web app.
- Required fields and validation errors are visible and associated with the correct controls.
- Owner selection loads real owner options from the Users API.
- Multiple addresses can be added, edited, and removed in the form while enforcing city/state.
- Inactive customers are hidden by default and visible through the status filter.
- Desktop and mobile layouts avoid text overflow and incoherent overlapping UI.

## Relevant Files

- `apps/web/src/app/router.tsx`
- `apps/web/src/routes/home-route.tsx`
- `apps/web/src/routes/customers-route.tsx`
- `apps/web/src/routes/customer-detail-route.tsx`
- `apps/web/src/routes/customer-create-route.tsx`
- `apps/web/src/routes/customer-edit-route.tsx`
- `apps/web/src/features/customers/views/customers-list-view.tsx`
- `apps/web/src/features/customers/views/customer-detail-view.tsx`
- `apps/web/src/features/customers/views/customer-form-view.tsx`
- `apps/web/src/components/ui/*`
