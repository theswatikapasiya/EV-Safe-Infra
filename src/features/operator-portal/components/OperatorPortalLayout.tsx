import { ROUTES } from '@/config/app';
import { CommandShell } from '@/components/layout/CommandShell';
import {
  getOperatorRouteMeta,
  OPERATOR_BOTTOM_ITEMS,
  OPERATOR_NAV_GROUPS,
} from '@/features/operator-portal/config/navigation';

export function OperatorPortalLayout() {
  return (
    <CommandShell
      portalName="Operator Command"
      environmentBadge="STATION OPERATIONS"
      homeRoute={ROUTES.operator.overview}
      navGroups={OPERATOR_NAV_GROUPS}
      bottomItems={OPERATOR_BOTTOM_ITEMS}
      resolveRouteMeta={getOperatorRouteMeta}
      accentTone="operator"
    />
  );
}

