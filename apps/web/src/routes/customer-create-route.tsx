/* eslint-disable react-refresh/only-export-components */
import { useNavigate, createRoute } from '@tanstack/react-router';
import { CustomerFormView } from '@/features/customers/views/customer-form-view';
import type { CustomerModel } from '@/features/customers/model/customer.types';
import { rootRoute } from './root-route';

function CustomerCreatePage(): React.ReactElement {
  const navigate = useNavigate();

  return (
    <CustomerFormView
      mode="create"
      onSaved={(customer: CustomerModel['Detail']) => {
        void navigate({ to: '/customers/$customerId', params: { customerId: customer.id } });
      }}
    />
  );
}

export const customerCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers/new',
  component: CustomerCreatePage,
});
