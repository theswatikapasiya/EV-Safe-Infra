import { ROUTES } from '@/config/app';
import type { UserRole } from '@/services/auth/auth.service';

export const USER_ROLES: readonly UserRole[] = [
  'EV_OWNER',
  'STATION_OPERATOR',
  'ADMIN',
] as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  EV_OWNER: 'EV Owner',
  STATION_OPERATOR: 'Station Operator',
  ADMIN: 'Administrator',
};

export const ROLE_PORTAL_NAMES: Record<UserRole, string> = {
  EV_OWNER: 'EV Owner Portal',
  STATION_OPERATOR: 'Station Operator Command Centre',
  ADMIN: 'Admin & Security Command Centre',
};

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  EV_OWNER: ROUTES.app.dashboard,
  STATION_OPERATOR: ROUTES.operator.overview,
  ADMIN: ROUTES.admin.overview,
};

export const ROLE_PROFILE_ROUTES: Record<UserRole, string> = {
  EV_OWNER: ROUTES.app.profile,
  STATION_OPERATOR: ROUTES.operator.profile,
  ADMIN: ROUTES.admin.settings,
};

export const ROLE_SETTINGS_ROUTES: Record<UserRole, string> = {
  EV_OWNER: ROUTES.app.settings,
  STATION_OPERATOR: ROUTES.operator.settings,
  ADMIN: ROUTES.admin.settings,
};

export function getDefaultRouteForRole(role?: UserRole | null): string {
  if (!role) return ROUTES.login;
  return ROLE_HOME_ROUTES[role] ?? ROUTES.login;
}

export function isPathAllowedForRole(
  pathname: string,
  role?: UserRole | null,
): boolean {
  if (!role) return false;
  if (pathname.startsWith(ROUTES.app.root)) {
    return role === 'EV_OWNER';
  }
  if (pathname.startsWith(ROUTES.operator.root)) {
    return role === 'STATION_OPERATOR';
  }
  if (pathname.startsWith(ROUTES.admin.root)) {
    return role === 'ADMIN';
  }
  return false;
}

