# Repository Guidelines

## Project Structure & Module Organization

This is a Yarn 4 workspace monorepo. Application code lives in `apps/`: `apps/api` is a NestJS API using TypeScript, TypeORM, Postgres, Swagger, Zod, and Vitest; `apps/web` is a React/Vite client using Tailwind, shadcn/ui, TanStack Query, TanStack Router, and Vitest. Shared tooling lives in `packages/`: `eslint-config`, `typescript-config`, and `prettier-config`. Do not edit generated `dist/` output. Local environment examples are in `apps/api/.env.example` and `apps/web/.env.example`.

## Build, Test, and Development Commands

Run commands from the repository root with Yarn 4 via Corepack.

- `yarn install`: install workspace dependencies.
- `yarn dev`: start API watch mode and the Vite web server.
- `docker compose up -d postgres`: start the local Postgres database.
- `yarn build`: build both workspaces.
- `yarn lint`: run ESLint for API and web.
- `yarn typecheck`: run TypeScript checks.
- `yarn test`: run Vitest suites.
- `yarn format` / `yarn format:check`: write or verify Prettier formatting.

Use workspace commands for focused work, for example `yarn workspace @crm/api test` or `yarn workspace @crm/web dev`.

## Coding Style & Naming Conventions

Write TypeScript throughout. Prettier enforces single quotes, semicolons, trailing commas, and a 100-column print width. ESLint uses strict type-checked TypeScript rules and a local `single-export-per-file` rule, so keep files focused around one exported unit. Prefer `type` aliases over `interface`. Use PascalCase for React components and NestJS classes, camelCase for functions and variables, and kebab-case for route filenames when established.

## Testing Guidelines

Vitest is configured for both workspaces. Place tests near the code they exercise or under the relevant app test area using `*.test.ts`, `*.test.tsx`, `*.spec.ts`, or `*.spec.tsx`. API tests may use `@nestjs/testing` and `supertest`; web tests should target behavior with React Testing Library-compatible patterns. Run `yarn test`, `yarn typecheck`, and `yarn lint` before opening a PR.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so use clear, imperative commit subjects such as `Add customer list filters` or `Fix API env validation`. Keep commits scoped to one logical change. PRs should include a short description, test results, linked issue or task, screenshots for UI changes, and notes about environment or migration steps.

## Security & Configuration Tips

Do not commit real `.env` values. Copy from `.env.example` for local setup and keep secrets outside version control. Use the Docker Compose Postgres service for local database work unless a task explicitly requires another database.
