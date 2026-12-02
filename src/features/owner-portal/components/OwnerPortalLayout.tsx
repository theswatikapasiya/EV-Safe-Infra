import * as React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { Dialog as RadixDialog } from 'radix-ui';

import { getPortalRouteMeta } from '@/features/owner-portal/config/navigation';
import { OwnerHeader } from '@/features/owner-portal/components/OwnerHeader';
import {
  OwnerSidebar,
  SidebarNavigationContent,
} from '@/features/owner-portal/components/OwnerSidebar';

export function OwnerPortalLayout() {
  const { pathname } = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const routeMeta = getPortalRouteMeta(pathname);

  React.useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  return (
    <div
      data-theme="owner"
      className="flex min-h-screen w-full overflow-x-clip bg-background text-foreground"
    >
      {/* Persistent Desktop Sidebar */}
      <OwnerSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* Mobile & Tablet Navigation Drawer */}
      <RadixDialog.Root open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] lg:hidden" />
          <RadixDialog.Content
            aria-label="Mobile navigation menu"
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-md focus:outline-none lg:hidden"
          >
            <RadixDialog.Title className="sr-only">
              EVSafeInfra Owner Portal Navigation
            </RadixDialog.Title>
            <RadixDialog.Description className="sr-only">
              Navigate across EV Owner Portal sections and account settings.
            </RadixDialog.Description>
            <div className="relative h-full">
              <SidebarNavigationContent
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

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <OwnerHeader
          title={routeMeta.title}
          breadcrumbs={routeMeta.breadcrumbs}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

