/* eslint-disable react-refresh/only-export-components */
import { Navigate, createRoute } from '@tanstack/react-router';
import { rootRoute } from './root-route';

function HomePage(): React.ReactElement {
  return <Navigate to="/customers" replace />;
}

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});
