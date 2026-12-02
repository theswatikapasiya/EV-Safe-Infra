import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { ROLE_PROFILE_ROUTES, ROLE_SETTINGS_ROUTES } from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/utils/cn';

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'EV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface ProfileMenuProps {
  variant?: 'header' | 'sidebar';
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function ProfileMenu({
  variant = 'header',
  collapsed = false,
  onNavigate,
}: ProfileMenuProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.fullName ?? 'EVSafeInfra User';
  const displayRole = user?.role ?? 'EV_OWNER';
  const initials = getInitials(displayName);

  const handleRoute = (path: string) => {
    onNavigate?.();
    navigate(path);
  };

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === 'sidebar' ? (
          <button
            type="button"
            aria-label="Open profile and account menu"
            className={cn(
              'flex w-full cursor-pointer items-center rounded-md border border-border bg-background/70 p-2 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              collapsed ? 'justify-center' : 'justify-between gap-2.5',
            )}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                {initials}
              </span>
              {!collapsed ? (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {displayName}
                  </p>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    {displayRole}
                  </p>
                </div>
              ) : null}
            </div>
            {!collapsed ? (
              <ChevronDown
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            ) : null}
          </button>
        ) : (
          <button
            type="button"
            aria-label="Open user menu"
            className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2.5 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-primary text-[11px] font-semibold text-primary-foreground">
              {initials}
            </span>
            <span className="hidden text-xs font-medium text-foreground sm:inline">
              {displayName}
            </span>
            <ChevronDown
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </button>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={variant === 'sidebar' ? 'start' : 'end'}
        side={variant === 'sidebar' ? 'top' : 'bottom'}
        className="w-56"
      >
        <DropdownMenuLabel className="space-y-0.5 py-1.5">
          <p className="text-xs font-semibold text-foreground">{displayName}</p>
          <p className="truncate text-[11px] font-normal text-muted-foreground">
            {user?.email ?? ''}
          </p>
          <p className="font-mono text-[10px] font-normal text-muted-foreground">
            {displayRole}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => handleRoute(ROLE_PROFILE_ROUTES[displayRole])}
        >
          <User className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>My Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => handleRoute(ROLE_SETTINGS_ROUTES[displayRole])}
        >
          <Settings
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void handleLogout()}
          className="text-destructive focus:bg-destructive-subtle focus:text-destructive"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
