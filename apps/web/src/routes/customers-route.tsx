/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function CustomersPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Customers"
      description="Manage company accounts, lifecycle stages, and commercial ownership."
      metrics={[
        { label: 'Active accounts', value: '128' },
        { label: 'Open renewals', value: '18' },
        { label: 'At-risk customers', value: '7' },
      ]}
    />
  );
}

export const customersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers',
  component: CustomersPage,
});
