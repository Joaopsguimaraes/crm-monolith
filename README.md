# CRM Monolith

Monorepo Yarn Workspaces para API NestJS e Web React/Vite.

## Workspaces

- `apps/api`: API NestJS com TypeScript, Vitest, Swagger, TypeORM, Postgres e Zod.
- `apps/web`: Front-end React com Vite, Tailwind, shadcn/ui, TanStack Query e TanStack Router.
- `packages/eslint-config`: configuração ESLint compartilhada.
- `packages/typescript-config`: configuração TypeScript compartilhada.
- `packages/prettier-config`: configuração Prettier compartilhada.

## Comandos

```bash
yarn install
yarn dev
yarn lint
yarn typecheck
yarn test
yarn build
```

## Banco local

```bash
docker compose up -d postgres
```

Copie `apps/api/.env.example` para `apps/api/.env` se quiser customizar variáveis locais.

## Yarn workspace

Run these from the project root:

```shell
corepack enable
corepack prepare yarn@4.9.2 --activate
yarn --version
yarn install
yarn dev

yarn --version should print 4.9.2.
```

If it still prints 1.22.22, your global Yarn v1 is taking precedence. Fix that with:

```shell
npm uninstall -g yarn
corepack enable
corepack prepare yarn@4.9.2 --activate
```

Then retry:

```shell
yarn --version
yarn install
```

If corepack is not found, use a newer Node version first. With nvm, for example:

```shell
nvm install 20
nvm use 20
corepack enable
corepack prepare yarn@4.9.2 --activate
```

The issue is that this repo expects Yarn 4 via Corepack, but your terminal is currently using old global Yarn 1.
