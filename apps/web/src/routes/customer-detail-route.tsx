/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { CustomerDetailView } from '@/features/customers/views/customer-detail-view';
import { rootRoute } from './root-route';

function CustomerDetailPage(): React.ReactElement {
  const { customerId } = customerDetailRoute.useParams();

  return <CustomerDetailView customerId={customerId} />;
}

export const customerDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers/$customerId',
  component: CustomerDetailPage,
});
