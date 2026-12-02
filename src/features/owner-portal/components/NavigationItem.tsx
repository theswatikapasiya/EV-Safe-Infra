import { NavLink } from 'react-router-dom';

import type { PortalNavItem } from '@/features/owner-portal/config/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/utils/cn';

export interface NavigationItemProps {
  item: PortalNavItem;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function NavigationItem({
  item,
  collapsed = false,
  onNavigate,
}: NavigationItemProps) {
  const Icon = item.icon;

  const linkNode = (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex h-9 items-center rounded-md border text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
          isActive
            ? 'border-border bg-accent-subtle font-medium text-primary shadow-xs'
            : 'border-transparent text-secondary-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          {/* Non-color-only active bar */}
          {isActive && !collapsed ? (
            <span
              aria-hidden="true"
              className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-primary"
            />
          ) : null}

          <Icon
            className={cn(
              'size-4 shrink-0 transition-colors',
              isActive
                ? 'text-primary'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
            aria-hidden="true"
          />

          {!collapsed ? <span className="truncate">{item.label}</span> : null}
        </>
      )}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    );
  }

  return linkNode;
}

