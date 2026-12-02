import { httpClient } from '@/services/http';
import {
  type AuditLogRecord,
  type BackendAuditLogDto,
  type BackendChargerStatus,
  type BackendOperatorChargerDto,
  type BackendQueueDto,
  type BackendSessionDto,
  type BackendStationDto,
  mapAuditLogDto,
  mapOperatorChargerDto,
  mapQueueDto,
  mapSessionDto,
  mapStationDto,
  type OperatorChargerRecord,
} from '@/services/mappers/commandMappers';
import type {
  ChargingSessionRecord,
  QueueEntryRecord,
  SessionStatus,
} from '@/features/owner-portal/sessions/types/session.types';
import type { ChargingStation } from '@/features/owner-portal/stations/types/station.types';

export interface OperatorAlertRecord {
  id: string;
  severity: 'warning' | 'critical' | 'info';
  stationId: string;
  stationName: string;
  sourceType: 'charger' | 'session';
  sourceId: string;
  title: string;
  detail: string;
  observedAt: string;
}

export interface OperatorOverviewData {
  stationSummary: {
    assignedStations: number;
    operationalStations: number;
    stationsWithIssues: number;
    totalChargers: number;
    chargersOperational: number;
    chargersOccupied: number;
    chargersUnavailable: number;
    chargersMaintenance: number;
  };
  chargingOperations: {
    activeSessions: number;
    queuedEntries: number;
    completedSessions: number;
    failedSessions: number;
  };
  alerts: OperatorAlertRecord[];
  recentActivity: AuditLogRecord[];
  assignedStations: ChargingStation[];
}

export interface OperatorStationDetailData {
  station: ChargingStation;
  chargers: OperatorChargerRecord[];
  activeSessions: ChargingSessionRecord[];
  queueEntries: QueueEntryRecord[];
  maintenanceItems: OperatorChargerRecord[];
  recentActivity: AuditLogRecord[];
}

export interface OperatorMaintenanceData {
  chargersUnderMaintenance: OperatorChargerRecord[];
  unavailableChargers: OperatorChargerRecord[];
  maintenanceHistory: AuditLogRecord[];
  workOrderWorkflowImplemented: boolean;
  apiRequirementsNote: string;
}

interface BackendOperatorOverviewDto {
  station_summary: {
    assigned_stations: number;
    operational_stations: number;
    stations_with_issues: number;
    total_chargers: number;
    chargers_operational: number;
    chargers_occupied: number;
    chargers_unavailable: number;
    chargers_maintenance: number;
  };
  charging_operations: {
    active_sessions: number;
    queued_entries: number;
    completed_sessions: number;
    failed_sessions: number;
  };
  alerts: Array<{
    id: string;
    severity: 'warning' | 'critical' | 'info';
    station_id: string;
    station_name: string;
    source_type: 'charger' | 'session';
    source_id: string;
    title: string;
    detail: string;
    observed_at: string;
  }>;
  recent_activity: BackendAuditLogDto[];
  assigned_stations: BackendStationDto[];
}

interface BackendOperatorStationDetailDto {
  station: BackendStationDto;
  chargers: BackendOperatorChargerDto[];
  active_sessions: BackendSessionDto[];
  queue_entries: BackendQueueDto[];
  maintenance_items: BackendOperatorChargerDto[];
  recent_activity: BackendAuditLogDto[];
}

interface BackendOperatorMaintenanceDto {
  chargers_under_maintenance: BackendOperatorChargerDto[];
  unavailable_chargers: BackendOperatorChargerDto[];
  maintenance_history: BackendAuditLogDto[];
  work_order_workflow_implemented: boolean;
  api_requirements_note: string;
}

export const operatorService = {
  async getOverview(): Promise<OperatorOverviewData> {
    const dto = await httpClient.get<BackendOperatorOverviewDto>(
      '/operator/overview',
    );
    return {
      stationSummary: {
        assignedStations: dto.station_summary.assigned_stations,
        operationalStations: dto.station_summary.operational_stations,
        stationsWithIssues: dto.station_summary.stations_with_issues,
        totalChargers: dto.station_summary.total_chargers,
        chargersOperational: dto.station_summary.chargers_operational,
        chargersOccupied: dto.station_summary.chargers_occupied,
        chargersUnavailable: dto.station_summary.chargers_unavailable,
        chargersMaintenance: dto.station_summary.chargers_maintenance,
      },
      chargingOperations: {
        activeSessions: dto.charging_operations.active_sessions,
        queuedEntries: dto.charging_operations.queued_entries,
        completedSessions: dto.charging_operations.completed_sessions,
        failedSessions: dto.charging_operations.failed_sessions,
      },
      alerts: dto.alerts.map((a) => ({
        id: a.id,
        severity: a.severity,
        stationId: a.station_id,
        stationName: a.station_name,
        sourceType: a.source_type,
        sourceId: a.source_id,
        title: a.title,
        detail: a.detail,
        observedAt: a.observed_at,
      })),
      recentActivity: dto.recent_activity.map(mapAuditLogDto),
      assignedStations: dto.assigned_stations.map(mapStationDto),
    };
  },

  async getStations(params?: {
    search?: string;
    status?: BackendChargerStatus;
  }): Promise<ChargingStation[]> {
    const rows = await httpClient.get<BackendStationDto[]>('/operator/stations', {
      params: {
        search: params?.search || undefined,
        status: params?.status || undefined,
      },
    });
    return rows.map(mapStationDto);
  },

  async getStationDetail(stationId: string): Promise<OperatorStationDetailData> {
    const dto = await httpClient.get<BackendOperatorStationDetailDto>(
      `/operator/stations/${encodeURIComponent(stationId)}`,
    );
    return {
      station: mapStationDto(dto.station),
      chargers: dto.chargers.map(mapOperatorChargerDto),
      activeSessions: dto.active_sessions.map(mapSessionDto),
      queueEntries: dto.queue_entries.map(mapQueueDto),
      maintenanceItems: dto.maintenance_items.map(mapOperatorChargerDto),
      recentActivity: dto.recent_activity.map(mapAuditLogDto),
    };
  },

  async getChargers(params?: {
    stationId?: string;
    status?: BackendChargerStatus;
  }): Promise<OperatorChargerRecord[]> {
    const rows = await httpClient.get<BackendOperatorChargerDto[]>(
      '/operator/chargers',
      {
        params: {
          station_id: params?.stationId || undefined,
          status: params?.status || undefined,
        },
      },
    );
    return rows.map(mapOperatorChargerDto);
  },

  async updateChargerStatus(
    chargerId: string,
    status: BackendChargerStatus,
  ): Promise<void> {
    await httpClient.patch(`/operator/chargers/${encodeURIComponent(chargerId)}/status`, {
      status,
    });
  },

  async getSessions(params?: {
    stationId?: string;
    status?: SessionStatus;
  }): Promise<ChargingSessionRecord[]> {
    const rows = await httpClient.get<BackendSessionDto[]>('/operator/sessions', {
      params: {
        station_id: params?.stationId || undefined,
        status: params?.status || undefined,
      },
    });
    return rows.map(mapSessionDto);
  },

  async getSessionDetail(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.get<BackendSessionDto>(
      `/operator/sessions/${encodeURIComponent(sessionId)}`,
    );
    return mapSessionDto(dto);
  },

  async getQueue(stationId?: string): Promise<QueueEntryRecord[]> {
    const rows = await httpClient.get<BackendQueueDto[]>('/operator/queue', {
      params: {
        station_id: stationId || undefined,
      },
    });
    return rows.map(mapQueueDto);
  },

  async advanceStationQueue(stationId: string): Promise<QueueEntryRecord | null> {
    const dto = await httpClient.post<BackendQueueDto | null>(
      `/operator/queue/stations/${encodeURIComponent(stationId)}/advance`,
    );
    return dto ? mapQueueDto(dto) : null;
  },

  async getMaintenance(): Promise<OperatorMaintenanceData> {
    const dto = await httpClient.get<BackendOperatorMaintenanceDto>(
      '/operator/maintenance',
    );
    return {
      chargersUnderMaintenance: dto.chargers_under_maintenance.map(
        mapOperatorChargerDto,
      ),
      unavailableChargers: dto.unavailable_chargers.map(mapOperatorChargerDto),
      maintenanceHistory: dto.maintenance_history.map(mapAuditLogDto),
      workOrderWorkflowImplemented: dto.work_order_workflow_implemented,
      apiRequirementsNote: dto.api_requirements_note,
    };
  },

  async getActivity(stationId?: string): Promise<AuditLogRecord[]> {
    const rows = await httpClient.get<BackendAuditLogDto[]>('/operator/activity', {
      params: {
        station_id: stationId || undefined,
      },
    });
    return rows.map(mapAuditLogDto);
  },
};

