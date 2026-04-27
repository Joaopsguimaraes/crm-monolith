/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function SettingsPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Settings"
      description="Centralize workspace configuration, user access, and operating preferences."
      metrics={[
        { label: 'Configured modules', value: '6' },
        { label: 'Pending reviews', value: '2' },
        { label: 'Workspace status', value: 'Ready' },
      ]}
    />
  );
}

export const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});
