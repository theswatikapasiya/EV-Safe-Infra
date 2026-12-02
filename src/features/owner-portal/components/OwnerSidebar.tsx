import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HelpCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import {
  OWNER_BOTTOM_SETTINGS_ITEM,
  OWNER_NAV_GROUPS,
} from '@/features/owner-portal/config/navigation';
import { useAuth } from '@/hooks/useAuth';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { NavigationItem } from '@/features/owner-portal/components/NavigationItem';
import { ProfileMenu } from '@/features/owner-portal/components/ProfileMenu';
import { cn } from '@/utils/cn';

interface SidebarNavigationContentProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  showCollapseToggle?: boolean;
}

export function SidebarNavigationContent({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  showCollapseToggle = false,
}: SidebarNavigationContentProps) {
  const [supportOpen, setSupportOpen] = React.useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    navigate(ROUTES.login, { replace: true });
  };

  const helpButton = (
    <button
      type="button"
      onClick={() => setSupportOpen(true)}
      aria-label={collapsed ? 'Help & Support' : undefined}
      className={cn(
        'group flex h-9 w-full cursor-pointer items-center rounded-md border border-transparent text-sm text-secondary-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
      )}
    >
      <HelpCircle
        className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
        aria-hidden="true"
      />
      {!collapsed ? <span className="truncate">Help &amp; Support</span> : null}
    </button>
  );

  const logoutButton = (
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
  );

  return (
    <div className="flex h-full flex-col bg-surface text-foreground">
      {/* Top Brand Header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-border px-3',
          collapsed ? 'justify-center' : 'justify-between gap-2 px-4',
        )}
      >
        <Link
          to={ROUTES.app.dashboard}
          onClick={onNavigate}
          aria-label="EVSafeInfra Owner Portal"
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <BrandLogo showWordmark={!collapsed} />
        </Link>

        {showCollapseToggle && onToggleCollapse && !collapsed ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            aria-expanded={!collapsed}
            className="size-8 text-muted-foreground hover:text-foreground"
          >
            <PanelLeftClose className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      {/* Expand button when collapsed */}
      {showCollapseToggle && onToggleCollapse && collapsed ? (
        <div className="flex justify-center border-b border-border py-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                aria-expanded={!collapsed}
                className="size-8 text-muted-foreground hover:text-foreground"
              >
                <PanelLeftOpen className="size-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      ) : null}

      {/* Main Navigation Groups */}
      <nav
        aria-label="EV Owner Portal navigation"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {OWNER_NAV_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1">
            {!collapsed ? (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </p>
            ) : (
              <Separator className="mx-auto my-2 w-6" />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavigationItem
                  key={item.id}
                  item={item}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Utility Navigation + Identity Footer */}
      <div className="shrink-0 space-y-3 border-t border-border p-3">
        <div className="space-y-0.5">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>{helpButton}</TooltipTrigger>
              <TooltipContent side="right">Help &amp; Support</TooltipContent>
            </Tooltip>
          ) : (
            helpButton
          )}

          <NavigationItem
            item={OWNER_BOTTOM_SETTINGS_ITEM}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        </div>

        <Separator />

        <div className="space-y-1.5">
          <ProfileMenu
            variant="sidebar"
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>{logoutButton}</TooltipTrigger>
              <TooltipContent side="right">Logout</TooltipContent>
            </Tooltip>
          ) : (
            logoutButton
          )}
        </div>
      </div>

      {/* Help & Support Placeholder Dialog */}
      <Dialog open={supportOpen} onOpenChange={setSupportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Help &amp; Support (Portal Foundation)</DialogTitle>
            <DialogDescription>
              Customer support guides, charging troubleshooting, and ticket
              submission workflows will be integrated in a future phase.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 rounded-md border border-border bg-muted/50 p-3.5 text-xs leading-relaxed text-secondary-foreground">
            You are currently previewing the Phase 4 EV Owner Portal layout
            foundation.
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button size="sm">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export interface OwnerSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function OwnerSidebar({
  collapsed,
  onToggleCollapse,
}: OwnerSidebarProps) {
  return (
    <aside
      aria-label="Primary sidebar"
      className={cn(
        'hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col',
        collapsed ? 'w-[68px]' : 'w-64',
      )}
    >
      <SidebarNavigationContent
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        showCollapseToggle
      />
    </aside>
  );
}

