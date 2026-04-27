import { IconBell, IconLogout, IconSearch, IconUserCircle } from '@tabler/icons-react';
import { useRouterState } from '@tanstack/react-router';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

const routeTitles = [
  { path: '/', title: 'Dashboard', eyebrow: 'CRM workspace' },
  { path: '/customers', title: 'Customers', eyebrow: 'Accounts and organizations' },
  { path: '/persons', title: 'Persons', eyebrow: 'Contacts and relationships' },
  { path: '/sales', title: 'Sales', eyebrow: 'Pipeline and opportunities' },
  { path: '/prospect', title: 'Prospect', eyebrow: 'Lead qualification' },
  { path: '/products', title: 'Products', eyebrow: 'Catalog and pricing' },
  { path: '/settings', title: 'Settings', eyebrow: 'Workspace administration' },
  { path: '/settings/users', title: 'Users', eyebrow: 'Access and permissions' },
  { path: '/settings/preferences', title: 'Preferences', eyebrow: 'Workspace defaults' },
] as const;

function getRouteTitle(pathname: string): (typeof routeTitles)[number] {
  const exactRoute = routeTitles.find((route) => route.path === pathname);

  if (exactRoute !== undefined) {
    return exactRoute;
  }

  return (
    routeTitles.find((route) => route.path !== '/' && pathname.startsWith(`${route.path}/`)) ??
    routeTitles[0]
  );
}

export function AppHeader(): React.ReactElement {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const routeTitle = getRouteTitle(pathname);

  return (
    <header className="sticky top-0 flex h-16 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-6">
      <a
        href="#crm-page-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <SidebarTrigger aria-label="Toggle navigation" />
      <Separator orientation="vertical" className="h-6" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium uppercase text-muted-foreground">
          {routeTitle.eyebrow}
        </p>
        <h1 className="truncate font-heading text-lg font-semibold">{routeTitle.title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon-sm" aria-label="Search">
          <IconSearch data-icon="inline-start" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Notifications">
          <IconBell data-icon="inline-start" aria-hidden="true" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open account menu">
              <Avatar size="sm">
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Admin workspace</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <IconUserCircle aria-hidden="true" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconLogout aria-hidden="true" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
