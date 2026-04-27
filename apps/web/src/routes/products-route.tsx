/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function ProductsPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Products"
      description="Organize products, price references, and package options used by sales."
      metrics={[
        { label: 'Catalog items', value: '34' },
        { label: 'Active bundles', value: '8' },
        { label: 'Draft pricing', value: '3' },
      ]}
    />
  );
}

export const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  component: ProductsPage,
});
