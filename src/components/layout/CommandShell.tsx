import * as React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  X,
} from 'lucide-react';
import { Dialog as RadixDialog } from 'radix-ui';

import { ROUTES } from '@/config/app';
import { ROLE_LABELS } from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';
import type {
  BreadcrumbSegment,
  PortalNavItem,
} from '@/features/owner-portal/config/navigation';
import { Breadcrumbs } from '@/features/owner-portal/components/Breadcrumbs';
import { NavigationItem } from '@/features/owner-portal/components/NavigationItem';
import { ProfileMenu } from '@/features/owner-portal/components/ProfileMenu';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/utils/cn';

export interface CommandNavGroup {
  id: string;
  label: string;
  items: PortalNavItem[];
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export interface CommandShellProps {
  portalName: string;
  environmentBadge: string;
  homeRoute: string;
  navGroups: CommandNavGroup[];
  bottomItems?: PortalNavItem[];
  resolveRouteMeta: (pathname: string) => {
    title: string;
    breadcrumbs: BreadcrumbSegment[];
  };
  accentTone?: 'operator' | 'admin';
}

interface SidebarContentProps {
  portalName: string;
  homeRoute: string;
  navGroups: CommandNavGroup[];
  bottomItems?: PortalNavItem[];
  collapsed?: boolean;
  showCollapseToggle?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

function CommandSidebarContent({
  portalName,
  homeRoute,
  navGroups,
  bottomItems = [],
  collapsed = false,
  showCollapseToggle = false,
  onToggleCollapse,
  onNavigate,
}: SidebarContentProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const group of navGroups) {
      const containsActive = group.items.some((item) =>
        pathname.startsWith(item.to),
      );
      init[group.id] = group.collapsible
        ? Boolean(group.defaultOpen || containsActive)
        : true;
    }
    return init;
  });

  React.useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const group of navGroups) {
        if (
          group.collapsible &&
          group.items.some((item) => pathname.startsWith(item.to)) &&
          !next[group.id]
        ) {
          next[group.id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [pathname, navGroups]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <div className="flex h-full flex-col bg-surface text-foreground">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-border px-3',
          collapsed ? 'justify-center' : 'justify-between gap-2 px-4',
        )}
      >
        <Link
          to={homeRoute}
          onClick={onNavigate}
          aria-label={`${portalName} overview`}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <BrandLogo showWordmark={!collapsed} />
        </Link>

        {showCollapseToggle && !collapsed ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
          >
            <PanelLeftClose className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      {showCollapseToggle && collapsed ? (
        <div className="flex justify-center border-b border-border py-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="size-8 text-muted-foreground hover:text-foreground"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      <nav
        aria-label={`${portalName} navigation`}
        className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4"
      >
        {navGroups.map((group) => {
          const isOpen = collapsed || !group.collapsible || openGroups[group.id];
          return (
            <div key={group.id} className="space-y-1">
              {!collapsed ? (
                group.collapsible ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(group.id)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-sm px-2.5 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span>{group.label}</span>
                    {isOpen ? (
                      <ChevronDown className="size-3" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="size-3" aria-hidden="true" />
                    )}
                  </button>
                ) : (
                  <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {group.label}
                  </p>
                )
              ) : null}

              {isOpen ? (
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavigationItem
                      key={item.id}
                      item={item}
                      collapsed={collapsed}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-border p-2.5">
        {bottomItems.length > 0 ? (
          <div className="space-y-1">
            {bottomItems.map((item) => (
              <NavigationItem
                key={item.id}
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : null}

        <Separator />
        <ProfileMenu
          variant="sidebar"
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <button
          type="button"
          onClick={() => void handleLogout()}
          aria-label={collapsed ? 'Logout' : undefined}
          className={cn(
            'group flex h-8 w-full cursor-pointer items-center rounded-md border border-transparent text-xs font-medium text-secondary-foreground transition-colors hover:bg-destructive-subtle hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
          )}
        >
          <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
          {!collapsed ? <span>Logout</span> : null}
        </button>
      </div>
    </div>
  );
}

export function CommandShell({
  portalName,
  environmentBadge,
  homeRoute,
  navGroups,
  bottomItems,
  resolveRouteMeta,
  accentTone = 'operator',
}: CommandShellProps) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const routeMeta = resolveRouteMeta(pathname);

  React.useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  return (
    <div
      data-theme="command"
      className="flex min-h-screen w-full overflow-x-clip bg-background text-foreground"
    >
      <aside
        aria-label={`${portalName} sidebar`}
        className={cn(
          'hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen',
          sidebarCollapsed ? 'lg:w-[74px]' : 'lg:w-64',
        )}
      >
        <CommandSidebarContent
          portalName={portalName}
          homeRoute={homeRoute}
          navGroups={navGroups}
          bottomItems={bottomItems}
          collapsed={sidebarCollapsed}
          showCollapseToggle
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
      </aside>

      <RadixDialog.Root open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[1px] lg:hidden" />
          <RadixDialog.Content
            aria-label="Mobile command navigation menu"
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface text-foreground shadow-md focus:outline-none lg:hidden"
          >
            <RadixDialog.Title className="sr-only">
              {portalName} Navigation
            </RadixDialog.Title>
            <RadixDialog.Description className="sr-only">
              Navigate across operational and security command sections.
            </RadixDialog.Description>
            <div className="relative h-full">
              <CommandSidebarContent
                portalName={portalName}
                homeRoute={homeRoute}
                navGroups={navGroups}
                bottomItems={bottomItems}
                onNavigate={() => setMobileNavOpen(false)}
              />
              <RadixDialog.Close
                aria-label="Close navigation menu"
                className="absolute top-4 right-3 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </RadixDialog.Close>
            </div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="size-9 shrink-0 lg:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>

            <div className="min-w-0">
              <Breadcrumbs items={routeMeta.breadcrumbs} className="hidden sm:flex" />
              <p className="truncate text-sm font-semibold text-foreground sm:mt-0.5 sm:text-[13px] sm:font-medium sm:text-secondary-foreground">
                {routeMeta.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Badge
              variant={accentTone === 'admin' ? 'destructive' : 'info'}
              className="hidden gap-1 font-mono text-[10px] tracking-wider sm:inline-flex"
            >
              <Shield className="size-3" aria-hidden="true" />
              <span>{environmentBadge}</span>
            </Badge>
            {user ? (
              <Badge variant="outline" className="hidden font-mono text-[10px] md:inline-flex">
                {ROLE_LABELS[user.role]}
              </Badge>
            ) : null}
            <ProfileMenu variant="header" />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

