import {
  IconAdjustments,
  IconBuildingStore,
  IconChartBar,
  IconPackage,
  IconSettings,
  IconTargetArrow,
  IconUserCog,
  IconUsers,
} from '@tabler/icons-react';
import { Link, useRouterState } from '@tanstack/react-router';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar';

const primaryNavigation = [
  { label: 'Customers', to: '/customers', icon: IconBuildingStore },
  { label: 'Persons', to: '/persons', icon: IconUsers },
  { label: 'Sales', to: '/sales', icon: IconChartBar },
  { label: 'Prospect', to: '/prospect', icon: IconTargetArrow },
  { label: 'Products', to: '/products', icon: IconPackage },
] as const;

const settingsNavigation = [
  { label: 'Users', to: '/settings/users', icon: IconUserCog },
  { label: 'Preferences', to: '/settings/preferences', icon: IconAdjustments },
] as const;

function isActivePath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function isSettingsPath(pathname: string): boolean {
  return pathname === '/settings' || pathname.startsWith('/settings/');
}

export function AppSidebar(): React.ReactElement {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <Sidebar
      className="md:w-[var(--sidebar-width)] md:group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)]"
      collapsible="icon"
      variant="sidebar"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="CRM">
              <Link to="/" aria-label="Go to home">
                <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary font-heading text-sm font-semibold text-sidebar-primary-foreground">
                  CM
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-heading text-sm font-semibold">CRM Monolith</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">Operations</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {primaryNavigation.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActivePath(pathname, item.to)}
                    tooltip={item.label}
                  >
                    <Link to={item.to}>
                      <item.icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isSettingsPath(pathname)} tooltip="Settings">
                  <Link to="/settings">
                    <IconSettings aria-hidden="true" />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
                <SidebarMenuSub>
                  {settingsNavigation.map((item) => (
                    <SidebarMenuSubItem key={item.to}>
                      <SidebarMenuSubButton asChild isActive={isActivePath(pathname, item.to)}>
                        <Link to={item.to}>
                          <item.icon aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
