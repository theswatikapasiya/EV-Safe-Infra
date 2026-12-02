import { Bell, Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function NotificationButton() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          className="relative size-9"
        >
          <Bell className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-72 p-0">
        <DropdownMenuLabel className="flex items-center justify-between px-3 py-2.5">
          <span className="text-xs font-semibold text-foreground">
            Notifications
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Demo Preview
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="m-0" />
        <div className="flex items-start gap-2.5 p-3.5 text-xs leading-relaxed text-secondary-foreground">
          <Info
            className="mt-0.5 size-4 shrink-0 text-info"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-foreground">No live notifications</p>
            <p className="mt-0.5 text-muted-foreground">
              Session alerts and account notifications will appear here once
              connected to the backend event stream.
            </p>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

