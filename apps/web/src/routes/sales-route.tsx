/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function SalesPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Sales"
      description="Review pipeline movement, close plans, and active revenue work."
      metrics={[
        { label: 'Open pipeline', value: '$284k' },
        { label: 'Closing this month', value: '12' },
        { label: 'Stalled deals', value: '5' },
      ]}
    />
  );
}

export const salesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales',
  component: SalesPage,
});
