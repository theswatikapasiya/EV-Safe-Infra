import { Menu } from 'lucide-react';

import type { BreadcrumbSegment } from '@/features/owner-portal/config/navigation';
import { Breadcrumbs } from '@/features/owner-portal/components/Breadcrumbs';
import { NotificationButton } from '@/features/owner-portal/components/NotificationButton';
import { ProfileMenu } from '@/features/owner-portal/components/ProfileMenu';
import { Button } from '@/components/ui/button';

export interface OwnerHeaderProps {
  title: string;
  breadcrumbs: BreadcrumbSegment[];
  onOpenMobileNav: () => void;
}

export function OwnerHeader({
  title,
  breadcrumbs,
  onOpenMobileNav,
}: OwnerHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="size-9 shrink-0 lg:hidden"
        >
          <Menu className="size-4" aria-hidden="true" />
        </Button>

        <div className="min-w-0">
          <Breadcrumbs items={breadcrumbs} className="hidden sm:flex" />
          <p className="truncate text-sm font-semibold text-foreground sm:mt-0.5 sm:text-[13px] sm:font-medium sm:text-secondary-foreground">
            {title}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <NotificationButton />
        <ProfileMenu variant="header" />
      </div>
    </header>
  );
}

