import {
  Activity,
  Building2,
  History,
  LayoutDashboard,
  ListOrdered,
  PlugZap,
  Settings,
  User,
  Wrench,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import type { CommandNavGroup } from '@/components/layout/CommandShell';
import type {
  BreadcrumbSegment,
  PortalNavItem,
} from '@/features/owner-portal/config/navigation';

export const OPERATOR_NAV_GROUPS: CommandNavGroup[] = [
  {
    id: 'command',
    label: 'Command',
    items: [
      {
        id: 'operator-overview',
        label: 'Overview',
        to: ROUTES.operator.overview,
        icon: LayoutDashboard,
        end: true,
      },
      {
        id: 'operator-stations',
        label: 'My Stations',
        to: ROUTES.operator.stations,
        icon: Building2,
      },
      {
        id: 'operator-chargers',
        label: 'Chargers',
        to: ROUTES.operator.chargers,
        icon: PlugZap,
      },
    ],
  },
  {
    id: 'operations',
    label: 'Live Operations',
    items: [
      {
        id: 'operator-sessions',
        label: 'Charging Sessions',
        to: ROUTES.operator.sessions,
        icon: Activity,
      },
      {
        id: 'operator-queue',
        label: 'Queue Control',
        to: ROUTES.operator.queue,
        icon: ListOrdered,
      },
      {
        id: 'operator-maintenance',
        label: 'Maintenance',
        to: ROUTES.operator.maintenance,
        icon: Wrench,
      },
      {
        id: 'operator-activity',
        label: 'Activity Log',
        to: ROUTES.operator.activity,
        icon: History,
      },
    ],
  },
];

export const OPERATOR_BOTTOM_ITEMS: PortalNavItem[] = [
  {
    id: 'operator-profile',
    label: 'Operator Profile',
    to: ROUTES.operator.profile,
    icon: User,
  },
  {
    id: 'operator-settings',
    label: 'Settings',
    to: ROUTES.operator.settings,
    icon: Settings,
  },
];

const ROUTE_META: Record<
  string,
  { title: string; breadcrumbs: BreadcrumbSegment[] }
> = {
  [ROUTES.operator.overview]: {
    title: 'Operator Overview',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Overview' }],
  },
  [ROUTES.operator.stations]: {
    title: 'My Assigned Stations',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'My Stations' }],
  },
  [ROUTES.operator.chargers]: {
    title: 'Charger Management',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Chargers' }],
  },
  [ROUTES.operator.sessions]: {
    title: 'Station Sessions',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Sessions' }],
  },
  [ROUTES.operator.queue]: {
    title: 'Queue Control',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Queue' }],
  },
  [ROUTES.operator.maintenance]: {
    title: 'Maintenance & Outages',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Maintenance' }],
  },
  [ROUTES.operator.activity]: {
    title: 'Operational Activity',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Activity' }],
  },
  [ROUTES.operator.profile]: {
    title: 'Operator Profile',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Profile' }],
  },
  [ROUTES.operator.settings]: {
    title: 'Operator Settings',
    breadcrumbs: [{ label: 'Operator Command' }, { label: 'Settings' }],
  },
};

export function getOperatorRouteMeta(pathname: string): {
  title: string;
  breadcrumbs: BreadcrumbSegment[];
} {
  if (ROUTE_META[pathname]) {
    return ROUTE_META[pathname];
  }
  if (pathname.startsWith(`${ROUTES.operator.stations}/`)) {
    return {
      title: 'Station Operations Detail',
      breadcrumbs: [
        { label: 'Operator Command', to: ROUTES.operator.overview },
        { label: 'My Stations', to: ROUTES.operator.stations },
        { label: 'Station Detail' },
      ],
    };
  }
  return {
    title: 'Station Operator Command Centre',
    breadcrumbs: [{ label: 'Operator Command' }],
  };
}

