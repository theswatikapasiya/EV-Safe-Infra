import type { LucideIcon } from 'lucide-react';
import {
  Car,
  CreditCard,
  LayoutDashboard,
  MapPin,
  ReceiptText,
  Settings,
  Zap,
} from 'lucide-react';

import { ROUTES } from '@/config/app';

export interface PortalNavItem {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface PortalNavGroup {
  id: string;
  label: string;
  items: PortalNavItem[];
}

export interface BreadcrumbSegment {
  label: string;
  to?: string;
}

export interface PortalRouteMeta {
  title: string;
  breadcrumbs: BreadcrumbSegment[];
}

export const OWNER_NAV_GROUPS: PortalNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        to: ROUTES.app.dashboard,
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    id: 'charging',
    label: 'Charging',
    items: [
      {
        id: 'vehicles',
        label: 'My Vehicles',
        to: ROUTES.app.vehicles,
        icon: Car,
      },
      {
        id: 'stations',
        label: 'Find Stations',
        to: ROUTES.app.stations,
        icon: MapPin,
      },
      {
        id: 'sessions',
        label: 'Charging Sessions',
        to: ROUTES.app.sessions,
        icon: Zap,
      },
    ],
  },
  {
    id: 'account',
    label: 'Account',
    items: [
      {
        id: 'billing',
        label: 'Billing & Transactions',
        to: ROUTES.app.billing,
        icon: CreditCard,
      },
      {
        id: 'receipts',
        label: 'Receipts',
        to: ROUTES.app.receipts,
        icon: ReceiptText,
      },
    ],
  },
];

export const OWNER_BOTTOM_SETTINGS_ITEM: PortalNavItem = {
  id: 'settings',
  label: 'Settings',
  to: ROUTES.app.settings,
  icon: Settings,
};

export const DEMO_OWNER_IDENTITY = {
  name: 'Demo Owner',
  initials: 'DO',
  roleLabel: 'Demo Account · Preview',
  email: 'owner@evsafeinfra.dev',
} as const;

const ROUTE_META_MAP: Record<string, PortalRouteMeta> = {
  [ROUTES.app.dashboard]: {
    title: 'Overview',
    breadcrumbs: [{ label: 'Owner Portal' }, { label: 'Overview' }],
  },
  [ROUTES.app.vehicles]: {
    title: 'My Vehicles',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'My Vehicles' },
    ],
  },
  [ROUTES.app.vehiclesRegister]: {
    title: 'Register a Vehicle',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'My Vehicles', to: ROUTES.app.vehicles },
      { label: 'Register a Vehicle' },
    ],
  },
  [ROUTES.app.stations]: {
    title: 'Charging Stations',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'Charging Stations' },
    ],
  },
  [ROUTES.app.sessions]: {
    title: 'Charging Sessions',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'Charging Sessions' },
    ],
  },
  [ROUTES.app.billing]: {
    title: 'Billing & Transactions',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'Billing & Transactions' },
    ],
  },
  [ROUTES.app.receipts]: {
    title: 'Charging Receipts',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'Charging Receipts' },
    ],
  },
  [ROUTES.app.profile]: {
    title: 'My Profile',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'My Profile' },
    ],
  },
  [ROUTES.app.settings]: {
    title: 'Settings',
    breadcrumbs: [
      { label: 'Owner Portal', to: ROUTES.app.dashboard },
      { label: 'Settings' },
    ],
  },
};

export function getPortalRouteMeta(pathname: string): PortalRouteMeta {
  if (pathname.startsWith(`${ROUTES.app.stations}/`)) {
    return {
      title: 'Station Details',
      breadcrumbs: [
        { label: 'Owner Portal', to: ROUTES.app.dashboard },
        { label: 'Charging Stations', to: ROUTES.app.stations },
        { label: 'Station Details' },
      ],
    };
  }

  return (
    ROUTE_META_MAP[pathname] ?? {
      title: 'Owner Portal',
      breadcrumbs: [
        { label: 'Owner Portal', to: ROUTES.app.dashboard },
        { label: 'Page Not Found' },
      ],
    }
  );
}

