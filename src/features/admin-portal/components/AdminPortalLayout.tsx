import { ROUTES } from '@/config/app';
import { CommandShell } from '@/components/layout/CommandShell';
import {
  ADMIN_BOTTOM_ITEMS,
  ADMIN_NAV_GROUPS,
  getAdminRouteMeta,
} from '@/features/admin-portal/config/navigation';

export function AdminPortalLayout() {
  return (
    <CommandShell
      portalName="Admin & SOC"
      environmentBadge="PRIVILEGED ADMIN · SOC"
      homeRoute={ROUTES.admin.overview}
      navGroups={ADMIN_NAV_GROUPS}
      bottomItems={ADMIN_BOTTOM_ITEMS}
      resolveRouteMeta={getAdminRouteMeta}
      accentTone="admin"
    />
  );
}

