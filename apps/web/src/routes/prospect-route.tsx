/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function ProspectPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Prospect"
      description="Qualify leads before they become customers, contacts, or sales opportunities."
      metrics={[
        { label: 'New leads', value: '46' },
        { label: 'Qualified', value: '19' },
        { label: 'Needs follow-up', value: '14' },
      ]}
    />
  );
}

export const prospectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/prospect',
  component: ProspectPage,
});
