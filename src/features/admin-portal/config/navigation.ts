import {
  Activity,
  AlertTriangle,
  Building2,
  ClipboardCheck,
  FileBarChart2,
  FileSearch,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  PlugZap,
  Radar,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import type { CommandNavGroup } from '@/components/layout/CommandShell';
import type {
  BreadcrumbSegment,
  PortalNavItem,
} from '@/features/owner-portal/config/navigation';

export const ADMIN_NAV_GROUPS: CommandNavGroup[] = [
  {
    id: 'platform',
    label: 'Platform Management',
    items: [
      {
        id: 'admin-overview',
        label: 'Overview',
        to: ROUTES.admin.overview,
        icon: LayoutDashboard,
        end: true,
      },
      {
        id: 'admin-users',
        label: 'Users & Roles',
        to: ROUTES.admin.users,
        icon: Users,
      },
      {
        id: 'admin-stations',
        label: 'Stations & Assignments',
        to: ROUTES.admin.stations,
        icon: Building2,
      },
      {
        id: 'admin-chargers',
        label: 'Chargers Inventory',
        to: ROUTES.admin.chargers,
        icon: PlugZap,
      },
      {
        id: 'admin-sessions',
        label: 'All Sessions',
        to: ROUTES.admin.sessions,
        icon: Activity,
      },
    ],
  },
  {
    id: 'security-ops',
    label: 'Security Operations',
    collapsible: true,
    defaultOpen: true,
    items: [
      {
        id: 'admin-security-overview',
        label: 'Security Overview',
        to: ROUTES.admin.security,
        icon: ShieldCheck,
        end: true,
      },
      {
        id: 'admin-security-events',
        label: 'Security Events',
        to: ROUTES.admin.securityEvents,
        icon: Radar,
      },
      {
        id: 'admin-security-findings',
        label: 'Findings',
        to: ROUTES.admin.securityFindings,
        icon: FileSearch,
      },
      {
        id: 'admin-security-incidents',
        label: 'Incidents',
        to: ROUTES.admin.securityIncidents,
        icon: ShieldAlert,
      },
      {
        id: 'admin-audit-logs',
        label: 'Audit Logs',
        to: ROUTES.admin.auditLogs,
        icon: ScrollText,
      },
    ],
  },
  {
    id: 'attack-lab',
    label: 'Attack Lab · Red Team',
    collapsible: true,
    defaultOpen: true,
    items: [
      {
        id: 'attack-lab-overview',
        label: 'Lab Overview',
        to: ROUTES.admin.attackLab,
        icon: FlaskConical,
        end: true,
      },
      {
        id: 'attack-lab-categories',
        label: 'Categories',
        to: ROUTES.admin.attackLabCategories,
        icon: ListChecks,
      },
      {
        id: 'attack-lab-test-cases',
        label: 'Test Cases',
        to: ROUTES.admin.attackLabTestCases,
        icon: ClipboardCheck,
      },
      {
        id: 'attack-lab-executions',
        label: 'Executions',
        to: ROUTES.admin.attackLabExecutions,
        icon: AlertTriangle,
      },
      {
        id: 'attack-lab-findings',
        label: 'Lab Findings',
        to: ROUTES.admin.attackLabFindings,
        icon: FileSearch,
      },
      {
        id: 'attack-lab-reports',
        label: 'Reports',
        to: ROUTES.admin.attackLabReports,
        icon: FileBarChart2,
      },
    ],
  },
];

export const ADMIN_BOTTOM_ITEMS: PortalNavItem[] = [
  {
    id: 'admin-system-health',
    label: 'System Health',
    to: ROUTES.admin.systemHealth,
    icon: HeartPulse,
  },
  {
    id: 'admin-settings',
    label: 'Admin Settings',
    to: ROUTES.admin.settings,
    icon: Settings,
  },
];

const ROUTE_META: Record<
  string,
  { title: string; breadcrumbs: BreadcrumbSegment[] }
> = {
  [ROUTES.admin.overview]: {
    title: 'Platform & Security Overview',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Overview' }],
  },
  [ROUTES.admin.users]: {
    title: 'User & RBAC Administration',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Users & Roles' }],
  },
  [ROUTES.admin.stations]: {
    title: 'Infrastructure & Station Assignments',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Stations' }],
  },
  [ROUTES.admin.chargers]: {
    title: 'Platform Charger Inventory',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Chargers' }],
  },
  [ROUTES.admin.sessions]: {
    title: 'Platform Charging Sessions',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Sessions' }],
  },
  [ROUTES.admin.security]: {
    title: 'Security Operations Overview',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Security Operations' }],
  },
  [ROUTES.admin.securityEvents]: {
    title: 'Security Event Stream',
    breadcrumbs: [
      { label: 'Admin SOC' },
      { label: 'Security', to: ROUTES.admin.security },
      { label: 'Events' },
    ],
  },
  [ROUTES.admin.securityFindings]: {
    title: 'Security Findings Registry',
    breadcrumbs: [
      { label: 'Admin SOC' },
      { label: 'Security', to: ROUTES.admin.security },
      { label: 'Findings' },
    ],
  },
  [ROUTES.admin.securityIncidents]: {
    title: 'Incident Management',
    breadcrumbs: [
      { label: 'Admin SOC' },
      { label: 'Security', to: ROUTES.admin.security },
      { label: 'Incidents' },
    ],
  },
  [ROUTES.admin.attackLab]: {
    title: 'Attack Lab Overview',
    breadcrumbs: [
      { label: 'Admin SOC' },
      { label: 'Security', to: ROUTES.admin.security },
      { label: 'Attack Lab' },
    ],
  },
  [ROUTES.admin.attackLabCategories]: {
    title: 'Attack Categories Framework',
    breadcrumbs: [
      { label: 'Attack Lab', to: ROUTES.admin.attackLab },
      { label: 'Categories' },
    ],
  },
  [ROUTES.admin.attackLabTestCases]: {
    title: 'Attack Lab Test Cases',
    breadcrumbs: [
      { label: 'Attack Lab', to: ROUTES.admin.attackLab },
      { label: 'Test Cases' },
    ],
  },
  [ROUTES.admin.attackLabExecutions]: {
    title: 'Attack Lab Executions',
    breadcrumbs: [
      { label: 'Attack Lab', to: ROUTES.admin.attackLab },
      { label: 'Executions' },
    ],
  },
  [ROUTES.admin.attackLabFindings]: {
    title: 'Attack Lab Findings',
    breadcrumbs: [
      { label: 'Attack Lab', to: ROUTES.admin.attackLab },
      { label: 'Findings' },
    ],
  },
  [ROUTES.admin.attackLabReports]: {
    title: 'Assessment Reports',
    breadcrumbs: [
      { label: 'Attack Lab', to: ROUTES.admin.attackLab },
      { label: 'Reports' },
    ],
  },
  [ROUTES.admin.auditLogs]: {
    title: 'Audit Logs',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Audit Logs' }],
  },
  [ROUTES.admin.systemHealth]: {
    title: 'System Health',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'System Health' }],
  },
  [ROUTES.admin.settings]: {
    title: 'Admin Settings',
    breadcrumbs: [{ label: 'Admin SOC' }, { label: 'Settings' }],
  },
};

export function getAdminRouteMeta(pathname: string): {
  title: string;
  breadcrumbs: BreadcrumbSegment[];
} {
  return (
    ROUTE_META[pathname] ?? {
      title: 'Administrator & Security Command Centre',
      breadcrumbs: [{ label: 'Admin SOC' }],
    }
  );
}

