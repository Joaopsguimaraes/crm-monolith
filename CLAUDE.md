# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Toolchain

Yarn 4 via Corepack is required — Yarn 1 silently breaks workspace resolution. If `yarn --version` does not print `4.9.2`, run:

```bash
corepack enable
corepack prepare yarn@4.9.2 --activate
```

## Commands

Run from the repo root unless noted. The aggregate scripts run API then web sequentially; for focused work prefer `yarn workspace @crm/api …` or `yarn workspace @crm/web …`.

```bash
yarn install
yarn dev                 # API watch + Vite dev server (parallel)
yarn build               # tsc + vite build
yarn lint                # ESLint, both workspaces
yarn typecheck           # tsc --noEmit, both workspaces
yarn test                # vitest run, both workspaces
yarn format              # prettier --write
docker compose up -d postgres   # local Postgres on :5432 (user/pass/db = crm)
```

Single test (Vitest takes a path or name pattern):

```bash
yarn workspace @crm/api test src/modules/users/application/create-user.use-case.spec.ts
yarn workspace @crm/web test -t 'creates a user'
```

Watch mode: `yarn workspace @crm/api test:watch` (or `@crm/web`).

## Environment

- `apps/api/.env` — `PORT`, `DATABASE_HOST/PORT/USER/PASSWORD/NAME`. Validated via Zod in `apps/api/src/config/env.ts`; missing/invalid vars crash bootstrap.
- `apps/web/.env` — `VITE_API_URL` (defaults to `http://localhost:3000` if unset).
- TypeORM runs with `synchronize: true` against the dev Postgres — schema is auto-applied from entities at boot, no migrations.
- Swagger UI is mounted at `/docs`.

## Architecture — API (`apps/api`)

NestJS + TypeORM organized as DDD-flavored modules under `src/modules/<feature>/`. Each module follows the same four-layer split, and crossing the boundary in the wrong direction is a code-smell:

- `domain/` — entities and value objects. Pure TS, no Nest, no ORM. E.g. `User`, `Customer`, `Email` VO.
- `application/` — use cases (one class per use case, `*-use-case.ts`) plus `ports/` (interfaces + DI tokens) and typed errors (`*.error.ts`). Use cases depend on port interfaces, never on TypeORM.
- `infra/persistence/typeorm/` — `*.orm-entity.ts` (TypeORM mapping), `*.mapper.ts` (orm ↔ domain), and `typeorm-*.repository.ts` implementing the application port.
- `presentation/` — Nest controller, Zod request schemas (`*.schema.ts`), and Swagger DTO classes (`*.dto.ts`) with a `fromDomain()` static. Validation goes through `common/pipes/zod-validation.pipe.ts` — do not use `class-validator`.

The module file (`<feature>.module.ts`) wires the repository token to its TypeORM implementation via `{ provide: TOKEN, useClass: ... }`. Cross-module dependencies happen by importing another module and reusing its exported tokens/use cases (e.g. `CustomersModule` imports `UsersModule` to validate owner ids).

Entities are registered in `app.module.ts`'s `TypeOrmModule.forRoot({ entities: [...] })` — adding a new ORM entity means updating that list.

## Architecture — Web (`apps/web`)

React 19 + Vite + TanStack Router/Query, organized as MVVM by feature under `src/features/<feature>/`:

- `model/` — Zod schemas and TS types (the API contract for the feature).
- `services/` — API calls, built on `shared/api/http-client.ts`. Components must never call `fetch` directly. Query keys live next to services (`*-query-keys.ts`).
- `view-model/` — hooks (`use-*-view-model.ts`) that own form state, mutations, derived state, and toast/router side-effects. Views consume them.
- `views/` — presentational components. Markup, accessibility, visual states only — no data fetching, no business rules.

`src/routes/` defines TanStack Router routes that compose views and view-models; the route tree is registered in `src/app/router.tsx`. `src/components/ui/` is the shadcn/ui primitive layer — reuse before forking. Import alias `@/` resolves to `src/`.

## Conventions worth knowing

- **One export per file.** A custom ESLint rule (`crm/single-export-per-file`, defined inline in `packages/eslint-config/base.js`) errors on multiple exports. Split DTOs, schemas, errors, etc. into their own files.
- **`type` over `interface`.** Enforced by `@typescript-eslint/consistent-type-definitions`.
- **`max-lines: 500`** warning per file — refactor before crossing it.
- **Tests must use `*.spec.ts` / `*.spec.tsx`.** Vitest's `include` glob excludes `*.test.*`. API runs in `node`, web in `jsdom`.
- **Web component testing is Playwright, not Vitest.** Vitest in the web workspace is for hooks, services, schemas, and other isolated logic — see `apps/web/README.md` for the rationale.
- **Prettier:** single quotes, semicolons, trailing commas, 100-col width. Run `yarn format:check` before committing.

## Process docs and templates

- `docs_team/templates/` — PRD, tech spec, and task templates used by the `prd-writer`, `techspec-writer`, `tasks-writer`, and `task-executor` skills.
- `tasks/<feature>/` — generated PRD + tech spec + numbered task files for in-flight features (e.g. `tasks/prd-customers/`).
- `AGENTS.md` and `apps/web/README.md` carry additional contributor guidance; keep them in sync if you change conventions here.
