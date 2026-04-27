/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function SettingsUsersPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Users"
      description="Prepare access management for administrators, sales users, and service users."
      metrics={[
        { label: 'Workspace users', value: '12' },
        { label: 'Administrators', value: '3' },
        { label: 'Invites pending', value: '4' },
      ]}
    />
  );
}

export const settingsUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings/users',
  component: SettingsUsersPage,
});
