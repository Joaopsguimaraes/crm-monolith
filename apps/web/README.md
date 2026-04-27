# CRM Web

Frontend do CRM Monolith, implementado com React, TypeScript e Vite. O app segue uma organizacao por responsabilidades, mantendo composicao de aplicacao, rotas, features, servicos, modelos, componentes reutilizaveis e infraestrutura compartilhada em pastas separadas.

## Stack principal

- React 19 para construcao da interface.
- TypeScript para tipagem estatica.
- Vite para desenvolvimento local e build.
- TanStack Router para roteamento.
- TanStack Query para estado assincrono, cache e mutations.
- React Hook Form e Zod para formularios e validacao.
- Tailwind CSS para estilos utilitarios e tokens visuais.
- shadcn/ui, Radix UI e Tabler/Lucide icons para componentes acessiveis e consistentes.
- ESLint e Prettier para padronizacao de codigo.
- Vitest para testes unitarios de logica.
- Playwright para testes de componentes e interacoes visuais.

## Estrutura do projeto

```txt
src/
  app/              # configuracoes globais da aplicacao
  components/ui/    # componentes base reutilizaveis
  features/         # funcionalidades de negocio organizadas por dominio
  lib/              # utilitarios genericos
  routes/           # definicao das rotas
  shared/           # infraestrutura compartilhada entre features
```

### `src/app`

Contem a composicao global da aplicacao, como router e Query Client. Arquivos desta pasta devem ser usados para configurar providers, clientes globais e integracoes de alto nivel.

### `src/routes`

Define as rotas com TanStack Router. Rotas devem compor telas e delegar regra de negocio para features, view-models e services.

### `src/features`

Cada feature deve concentrar tudo que pertence ao seu dominio:

- `model`: schemas, tipos, contratos e validacoes.
- `services`: comunicacao com APIs e gateways externos.
- `view-model`: hooks que coordenam estado, formularios, mutations e dados para a view.
- `views`: componentes de tela ou blocos de interface especificos da feature.

Essa separacao evita componentes com regra de negocio acoplada e facilita testes unitarios.

### `src/shared`

Contem infraestrutura reutilizavel, como `shared/api/http-client.ts`. Codigo aqui deve ser generico o suficiente para servir multiplas features.

### `src/components/ui`

Contem componentes base de interface. Esses componentes devem ser pequenos, reutilizaveis, acessiveis e consistentes com o design system do projeto.

## Padroes de arquitetura

- Preferir MVVM no frontend: componentes renderizam, view-models coordenam comportamento, services acessam dados externos e models validam contratos.
- Manter regras de formulario, mutations, estados derivados e efeitos em hooks de view-model.
- Manter componentes de view focados em markup, acessibilidade, composicao e estados visuais.
- Validar entradas e respostas externas com Zod sempre que houver contrato relevante.
- Acessar a API por services, nunca diretamente dentro de componentes.
- Centralizar infraestrutura HTTP em `shared/api`.
- Usar alias `@/` para imports a partir de `src`.
- Evitar arquivos grandes e responsabilidades misturadas. Quando uma feature crescer, separar model, service, view-model e view.

## Standards de codigo

- Todo codigo novo deve ser escrito em TypeScript.
- Preferir funcoes pequenas, nomes explicitos e baixo acoplamento.
- Nao duplicar regras de negocio entre componentes.
- Nao deixar componentes conhecerem detalhes de transporte HTTP.
- Usar Tailwind CSS com tokens ja definidos em `index.css` e `tailwind.config.ts`.
- Reutilizar componentes de `components/ui` antes de criar variacoes locais.
- Manter acessibilidade como padrao: labels, foco, estados de erro e semantica correta.
- Rodar lint, typecheck e testes antes de concluir alteracoes relevantes.

## Testes e TDD

Todo comportamento novo deve nascer com teste. O fluxo esperado e TDD:

1. Escrever um teste que descreva o comportamento esperado.
2. Ver o teste falhar pelo motivo correto.
3. Implementar o minimo necessario para passar.
4. Refatorar mantendo os testes verdes.

### Testes unitarios

Testes unitarios sao obrigatorios para hooks, services, helpers, schemas, mappers, validadores e qualquer regra de negocio ou transformacao de dados.

Padrao obrigatorio de nome:

- `*.spec.ts`
- `*.spec.tsx`

O Vitest esta configurado para executar apenas arquivos dentro de:

```txt
src/**/*.spec.ts
src/**/*.spec.tsx
```

Exemplos:

```txt
src/features/users/model/user.schemas.spec.ts
src/features/users/services/users-api.spec.ts
src/features/users/view-model/use-create-user-view-model.spec.tsx
src/shared/api/http-client.spec.ts
```

### Testes de componentes

Testes de componentes devem ser feitos com Playwright. Nao e necessario criar testes de componentes com Vitest.

Use Playwright para validar:

- renderizacao real do componente no browser;
- interacoes do usuario;
- estados de loading, erro, sucesso e vazio;
- comportamento responsivo;
- acessibilidade basica e navegacao por teclado quando aplicavel.

Vitest deve ficar restrito a logica isolada: hooks, services, helpers, schemas e contratos.

## Comandos

Na raiz do monorepo:

```bash
yarn workspace @crm/web dev
yarn workspace @crm/web build
yarn workspace @crm/web lint
yarn workspace @crm/web test
yarn workspace @crm/web typecheck
```

Dentro de `apps/web`:

```bash
yarn dev
yarn build
yarn lint
yarn test
yarn test:watch
yarn typecheck
```

## Variaveis de ambiente

O frontend usa `VITE_API_URL` para definir a URL base da API.

Se a variavel nao estiver configurada, o fallback atual e:

```txt
http://localhost:3000
```

## Checklist para novas features

- Criar a feature dentro de `src/features/<feature-name>`.
- Definir schemas, tipos e contratos em `model`.
- Escrever testes unitarios primeiro com `.spec.ts` ou `.spec.tsx`.
- Implementar services para comunicacao externa.
- Implementar view-models para coordenar estado e comportamento.
- Criar views sem regra de negocio acoplada.
- Cobrir componentes e fluxos de UI com Playwright.
- Rodar `yarn workspace @crm/web lint`, `test` e `typecheck`.
