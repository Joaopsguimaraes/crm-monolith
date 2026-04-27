import { createRouter } from '@tanstack/react-router';
import { customerCreateRoute } from '@/routes/customer-create-route';
import { customerDetailRoute } from '@/routes/customer-detail-route';
import { customerEditRoute } from '@/routes/customer-edit-route';
import { customersRoute } from '@/routes/customers-route';
import { homeRoute } from '@/routes/home-route';
import { personsRoute } from '@/routes/persons-route';
import { productsRoute } from '@/routes/products-route';
import { prospectRoute } from '@/routes/prospect-route';
import { rootRoute } from '@/routes/root-route';
import { salesRoute } from '@/routes/sales-route';
import { settingsPreferencesRoute } from '@/routes/settings-preferences-route';
import { settingsRoute } from '@/routes/settings-route';
import { settingsUsersRoute } from '@/routes/settings-users-route';

const routeTree = rootRoute.addChildren([
  homeRoute,
  customersRoute,
  customerCreateRoute,
  customerDetailRoute,
  customerEditRoute,
  personsRoute,
  salesRoute,
  prospectRoute,
  productsRoute,
  settingsRoute,
  settingsUsersRoute,
  settingsPreferencesRoute,
]);

export const router = createRouter({ routeTree });

/* eslint-disable @typescript-eslint/consistent-type-definitions */
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
