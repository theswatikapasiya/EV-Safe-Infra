import type { AccountStatus, UserRole } from '@/services/auth/auth.service';
import { httpClient } from '@/services/http';
import {
  type AuditCategory,
  type AuditLogRecord,
  type AuditResult,
  type BackendAuditLogDto,
  type BackendChargerStatus,
  type BackendOperatorChargerDto,
  type BackendSessionDto,
  type BackendStationDto,
  mapAuditLogDto,
  mapOperatorChargerDto,
  mapSessionDto,
  mapStationDto,
  type OperatorChargerRecord,
} from '@/services/mappers/commandMappers';
import type {
  ChargingSessionRecord,
  SessionStatus,
} from '@/features/owner-portal/sessions/types/session.types';
import type { ChargingStation } from '@/features/owner-portal/stations/types/station.types';

export interface AdminSystemHealthData {
  apiStatus: 'ok';
  databaseStatus: 'connected' | 'unavailable';
  redisStatus: 'connected' | 'unavailable';
  environment: string;
  appVersion: string;
  migrationRevision: string | null;
  checkedAt: string;
}

export interface AdminSecuritySummaryData {
  recentAuthSuccessCount: number;
  failedLoginAttemptsCount: number;
  unauthorizedAccessDenialsCount: number;
  privilegedActionsCount: number;
  securityFindingsCount: number;
  activeIncidentsCount: number;
  attackLabTestsExecuted: boolean;
}

export interface AdminOverviewData {
  platformOverview: {
    totalUsers: number;
    evOwners: number;
    stationOperators: number;
    administrators: number;
    totalStations: number;
    totalChargers: number;
    totalSessions: number;
  };
  infrastructureOverview: {
    operationalStations: number;
    unavailableStations: number;
    operationalChargers: number;
    occupiedChargers: number;
    unavailableChargers: number;
    maintenanceChargers: number;
  };
  applicationHealth: AdminSystemHealthData;
  securitySummary: AdminSecuritySummaryData;
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  assignedStationIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminStationRecord {
  station: ChargingStation;
  assignedOperators: Array<{
    userId: string;
    fullName: string;
    email: string;
  }>;
}

export interface AdminSecurityOverviewData {
  summary: AdminSecuritySummaryData;
  recentSecurityAuditLogs: AuditLogRecord[];
  eventsModuleNote: string;
  findingsModuleNote: string;
  incidentsModuleNote: string;
}

export interface AttackLabCategoryRecord {
  id: string;
  order: number;
  name: string;
  description: string;
  scope: string;
  testCaseCount: number;
  status: 'NOT TESTED';
  lastExecution: string | null;
}

export interface AttackLabStatusData {
  environmentDesignation: 'LOCAL AUTHORIZED TEST ENVIRONMENT';
  targetApplication: string;
  labScope: string;
  phaseNotice: string;
  testsExecuted: boolean;
  totalCategories: number;
  totalTestCases: number;
  categories: AttackLabCategoryRecord[];
}

interface BackendSystemHealthDto {
  api_status: 'ok';
  database_status: 'connected' | 'unavailable';
  redis_status: 'connected' | 'unavailable';
  environment: string;
  app_version: string;
  migration_revision: string | null;
  checked_at: string;
}

interface BackendSecuritySummaryDto {
  recent_auth_success_count: number;
  failed_login_attempts_count: number;
  unauthorized_access_denials_count: number;
  privileged_actions_count: number;
  security_findings_count: number;
  active_incidents_count: number;
  attack_lab_tests_executed: boolean;
}

interface BackendAdminOverviewDto {
  platform_overview: {
    total_users: number;
    ev_owners: number;
    station_operators: number;
    administrators: number;
    total_stations: number;
    total_chargers: number;
    total_sessions: number;
  };
  infrastructure_overview: {
    operational_stations: number;
    unavailable_stations: number;
    operational_chargers: number;
    occupied_chargers: number;
    unavailable_chargers: number;
    maintenance_chargers: number;
  };
  application_health: BackendSystemHealthDto;
  security_summary: BackendSecuritySummaryDto;
}

interface BackendAdminUserDto {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  account_status: AccountStatus;
  assigned_station_ids: string[];
  created_at: string;
  updated_at: string;
}

interface BackendAdminStationDto {
  station: BackendStationDto;
  assigned_operators: Array<{
    user_id: string;
    full_name: string;
    email: string;
  }>;
}

interface BackendAttackLabCategoryDto {
  id: string;
  order: number;
  name: string;
  description: string;
  scope: string;
  test_case_count: number;
  status: 'NOT TESTED';
  last_execution: string | null;
}

interface BackendAttackLabStatusDto {
  environment_designation: 'LOCAL AUTHORIZED TEST ENVIRONMENT';
  target_application: string;
  lab_scope: string;
  phase_notice: string;
  tests_executed: boolean;
  total_categories: number;
  total_test_cases: number;
  categories: BackendAttackLabCategoryDto[];
}

function mapHealth(dto: BackendSystemHealthDto): AdminSystemHealthData {
  return {
    apiStatus: dto.api_status,
    databaseStatus: dto.database_status,
    redisStatus: dto.redis_status,
    environment: dto.environment,
    appVersion: dto.app_version,
    migrationRevision: dto.migration_revision,
    checkedAt: dto.checked_at,
  };
}

function mapSecuritySummary(dto: BackendSecuritySummaryDto): AdminSecuritySummaryData {
  return {
    recentAuthSuccessCount: dto.recent_auth_success_count,
    failedLoginAttemptsCount: dto.failed_login_attempts_count,
    unauthorizedAccessDenialsCount: dto.unauthorized_access_denials_count,
    privilegedActionsCount: dto.privileged_actions_count,
    securityFindingsCount: dto.security_findings_count,
    activeIncidentsCount: dto.active_incidents_count,
    attackLabTestsExecuted: dto.attack_lab_tests_executed,
  };
}

function mapAdminUser(dto: BackendAdminUserDto): AdminUserRecord {
  return {
    id: dto.id,
    fullName: dto.full_name,
    email: dto.email,
    role: dto.role,
    accountStatus: dto.account_status,
    assignedStationIds: dto.assigned_station_ids,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function mapAttackLabCategory(
  dto: BackendAttackLabCategoryDto,
): AttackLabCategoryRecord {
  return {
    id: dto.id,
    order: dto.order,
    name: dto.name,
    description: dto.description,
    scope: dto.scope,
    testCaseCount: dto.test_case_count,
    status: dto.status,
    lastExecution: dto.last_execution,
  };
}

export const adminService = {
  async getOverview(): Promise<AdminOverviewData> {
    const dto = await httpClient.get<BackendAdminOverviewDto>('/admin/overview');
    return {
      platformOverview: {
        totalUsers: dto.platform_overview.total_users,
        evOwners: dto.platform_overview.ev_owners,
        stationOperators: dto.platform_overview.station_operators,
        administrators: dto.platform_overview.administrators,
        totalStations: dto.platform_overview.total_stations,
        totalChargers: dto.platform_overview.total_chargers,
        totalSessions: dto.platform_overview.total_sessions,
      },
      infrastructureOverview: {
        operationalStations: dto.infrastructure_overview.operational_stations,
        unavailableStations: dto.infrastructure_overview.unavailable_stations,
        operationalChargers: dto.infrastructure_overview.operational_chargers,
        occupiedChargers: dto.infrastructure_overview.occupied_chargers,
        unavailableChargers: dto.infrastructure_overview.unavailable_chargers,
        maintenanceChargers: dto.infrastructure_overview.maintenance_chargers,
      },
      applicationHealth: mapHealth(dto.application_health),
      securitySummary: mapSecuritySummary(dto.security_summary),
    };
  },

  async getUsers(params?: {
    search?: string;
    role?: UserRole;
    accountStatus?: AccountStatus;
  }): Promise<AdminUserRecord[]> {
    const rows = await httpClient.get<BackendAdminUserDto[]>('/admin/users', {
      params: {
        search: params?.search || undefined,
        role: params?.role || undefined,
        account_status: params?.accountStatus || undefined,
      },
    });
    return rows.map(mapAdminUser);
  },

  async updateUserRole(userId: string, role: UserRole): Promise<AdminUserRecord> {
    const dto = await httpClient.patch<BackendAdminUserDto>(
      `/admin/users/${encodeURIComponent(userId)}/role`,
      { role },
    );
    return mapAdminUser(dto);
  },

  async updateUserStatus(
    userId: string,
    accountStatus: AccountStatus,
  ): Promise<AdminUserRecord> {
    const dto = await httpClient.patch<BackendAdminUserDto>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      { account_status: accountStatus },
    );
    return mapAdminUser(dto);
  },

  async getStations(): Promise<AdminStationRecord[]> {
    const rows = await httpClient.get<BackendAdminStationDto[]>('/admin/stations');
    return rows.map((row) => ({
      station: mapStationDto(row.station),
      assignedOperators: row.assigned_operators.map((op) => ({
        userId: op.user_id,
        fullName: op.full_name,
        email: op.email,
      })),
    }));
  },

  async assignOperator(
    stationId: string,
    operatorUserId: string,
  ): Promise<void> {
    await httpClient.post(
      `/admin/stations/${encodeURIComponent(stationId)}/assignments`,
      { operator_user_id: operatorUserId },
    );
  },

  async removeOperatorAssignment(
    stationId: string,
    userId: string,
  ): Promise<void> {
    await httpClient.delete(
      `/admin/stations/${encodeURIComponent(stationId)}/assignments/${encodeURIComponent(userId)}`,
    );
  },

  async getChargers(params?: {
    stationId?: string;
    status?: BackendChargerStatus;
  }): Promise<OperatorChargerRecord[]> {
    const rows = await httpClient.get<BackendOperatorChargerDto[]>('/admin/chargers', {
      params: {
        station_id: params?.stationId || undefined,
        status: params?.status || undefined,
      },
    });
    return rows.map(mapOperatorChargerDto);
  },

  async updateChargerStatus(
    stationId: string,
    chargerId: string,
    status: BackendChargerStatus,
  ): Promise<void> {
    await httpClient.patch(
      `/stations/${encodeURIComponent(stationId)}/chargers/${encodeURIComponent(chargerId)}/status`,
      { status },
    );
  },

  async getSessions(params?: {
    stationId?: string;
    status?: SessionStatus;
  }): Promise<ChargingSessionRecord[]> {
    const rows = await httpClient.get<BackendSessionDto[]>('/admin/sessions', {
      params: {
        station_id: params?.stationId || undefined,
        status: params?.status || undefined,
      },
    });
    return rows.map(mapSessionDto);
  },

  async getAuditLogs(params?: {
    category?: AuditCategory;
    result?: AuditResult;
    search?: string;
  }): Promise<AuditLogRecord[]> {
    const rows = await httpClient.get<BackendAuditLogDto[]>('/admin/audit-logs', {
      params: {
        category: params?.category || undefined,
        result: params?.result || undefined,
        search: params?.search || undefined,
      },
    });
    return rows.map(mapAuditLogDto);
  },

  async getSystemHealth(): Promise<AdminSystemHealthData> {
    const dto = await httpClient.get<BackendSystemHealthDto>('/admin/system-health');
    return mapHealth(dto);
  },

  async getSecurityOverview(): Promise<AdminSecurityOverviewData> {
    const dto = await httpClient.get<{
      summary: BackendSecuritySummaryDto;
      recent_security_audit_logs: BackendAuditLogDto[];
      events_module_note: string;
      findings_module_note: string;
      incidents_module_note: string;
    }>('/admin/security/overview');

    return {
      summary: mapSecuritySummary(dto.summary),
      recentSecurityAuditLogs: dto.recent_security_audit_logs.map(mapAuditLogDto),
      eventsModuleNote: dto.events_module_note,
      findingsModuleNote: dto.findings_module_note,
      incidentsModuleNote: dto.incidents_module_note,
    };
  },

  async getAttackLabStatus(): Promise<AttackLabStatusData> {
    const dto = await httpClient.get<BackendAttackLabStatusDto>(
      '/admin/security/attack-lab/status',
    );
    return {
      environmentDesignation: dto.environment_designation,
      targetApplication: dto.target_application,
      labScope: dto.lab_scope,
      phaseNotice: dto.phase_notice,
      testsExecuted: dto.tests_executed,
      totalCategories: dto.total_categories,
      totalTestCases: dto.total_test_cases,
      categories: dto.categories.map(mapAttackLabCategory),
    };
  },
};

