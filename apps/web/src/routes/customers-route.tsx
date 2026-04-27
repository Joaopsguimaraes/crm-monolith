/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { CustomersListView } from '@/features/customers/views/customers-list-view';
import { rootRoute } from './root-route';

function CustomersPage(): React.ReactElement {
  return <CustomersListView />;
}

export const customersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers',
  component: CustomersPage,
});
