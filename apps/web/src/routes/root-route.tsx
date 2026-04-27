/* eslint-disable react-refresh/only-export-components */
import { Outlet, createRootRoute } from '@tanstack/react-router';
import { AppHeader } from '@/app/app-header';
import { AppSidebar } from '@/app/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

function RootLayout(): React.ReactElement {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset
        id="crm-main"
        className="min-w-0 bg-background/95 transition-[margin] duration-200 ease-linear md:ml-[var(--sidebar-width)] md:peer-data-[state=collapsed]:ml-[var(--sidebar-width-icon)]"
      >
        <AppHeader />
        <div id="crm-page-content" className="flex flex-1 flex-col">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export const rootRoute = createRootRoute({
  component: RootLayout,
});
