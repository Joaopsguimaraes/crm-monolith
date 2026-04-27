/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function PersonsPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Persons"
      description="Track contacts, roles, and the relationships connected to each account."
      metrics={[
        { label: 'Known contacts', value: '642' },
        { label: 'Decision makers', value: '94' },
        { label: 'Missing email', value: '21' },
      ]}
    />
  );
}

export const personsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/persons',
  component: PersonsPage,
});
