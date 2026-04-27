/* eslint-disable react-refresh/only-export-components */
import { useNavigate, createRoute } from '@tanstack/react-router';
import { CustomerFormView } from '@/features/customers/views/customer-form-view';
import type { CustomerModel } from '@/features/customers/model/customer.types';
import { useCustomerDetailViewModel } from '@/features/customers/view-model/use-customer-detail-view-model';
import { rootRoute } from './root-route';

function CustomerEditPage(): React.ReactElement {
  const { customerId } = customerEditRoute.useParams();
  const navigate = useNavigate();
  const vm = useCustomerDetailViewModel(customerId);

  return (
    <CustomerFormView
      customer={vm.customer}
      customerId={customerId}
      error={vm.error}
      isLoading={vm.isLoading}
      mode="edit"
      onSaved={(customer: CustomerModel['Detail']) => {
        void navigate({ to: '/customers/$customerId', params: { customerId: customer.id } });
      }}
    />
  );
}

export const customerEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/customers/$customerId/edit',
  component: CustomerEditPage,
});
