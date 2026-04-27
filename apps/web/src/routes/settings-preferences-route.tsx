/* eslint-disable react-refresh/only-export-components */
import { createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';
import { MockRoutePage } from './mock-route-page';

function SettingsPreferencesPage(): React.ReactElement {
  return (
    <MockRoutePage
      title="Preferences"
      description="Define workspace defaults for CRM navigation, notifications, and operating cadence."
      metrics={[
        { label: 'Default currency', value: 'USD' },
        { label: 'Timezone', value: 'Local' },
        { label: 'Notifications', value: 'Enabled' },
      ]}
    />
  );
}

export const settingsPreferencesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings/preferences',
  component: SettingsPreferencesPage,
});
