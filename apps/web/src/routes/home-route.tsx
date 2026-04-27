/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { CreateUserCard } from '@/features/users/views/create-user-card';
import { rootRoute } from './root-route';

function HomePage(): React.ReactElement {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-6 md:px-6 md:py-8">
      <section className="grid flex-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-8">
          <div className="inline-flex rounded-full border bg-card/80 px-4 py-2 text-sm font-semibold text-muted-foreground shadow-sm">
            CRM Monolith · Hexagonal API · MVVM Web
          </div>
          <div className="flex flex-col gap-5">
            <h1 className="max-w-3xl font-display text-5xl font-bold tracking-tight md:text-7xl">
              A compact base for a CRM that can grow without guessing.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              The scaffold keeps domain rules in the API core and UI behavior in view-models, so
              product code stays explicit as features are added.
            </p>
          </div>
        </div>

        <CreateUserCard />
      </section>
    </div>
  );
}

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});
