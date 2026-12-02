import { httpClient } from '@/services/http';
import type {
  ChargingSessionRecord,
  QueueEntryRecord,
  QueueStatus,
  SessionStatus,
} from '@/features/owner-portal/sessions/types/session.types';

interface BackendSessionDto {
  id: string;
  user_id: string;
  vehicle_id: string;
  vehicle_label: string;
  station_id: string;
  station_name: string;
  charger_id: string;
  charger_name: string;
  connector_type: string;
  charger_power_kw: string | number;
  effective_power_kw: string | number;
  status: SessionStatus;
  start_time: string | null;
  end_time: string | null;
  accumulated_active_seconds: number;
  energy_consumed_kwh: string | number;
  rate_per_kwh: string | number;
  estimated_cost: string | number;
  final_cost: string | number | null;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
}

interface BackendQueueDto {
  id: string;
  user_id: string;
  vehicle_id: string;
  vehicle_label: string;
  station_id: string;
  station_name: string;
  preferred_charger_type: 'AC' | 'DC' | null;
  status: QueueStatus;
  position: number;
  joined_at: string;
  called_at: string | null;
  expires_at: string | null;
}

function mapSession(dto: BackendSessionDto): ChargingSessionRecord {
  return {
    id: dto.id,
    userId: dto.user_id,
    vehicleId: dto.vehicle_id,
    vehicleLabel: dto.vehicle_label,
    stationId: dto.station_id,
    stationName: dto.station_name,
    chargerId: dto.charger_id,
    chargerName: dto.charger_name,
    connectorType: dto.connector_type,
    chargerPowerKw: Number(dto.charger_power_kw),
    effectivePowerKw: Number(dto.effective_power_kw),
    status: dto.status,
    startTime: dto.start_time,
    endTime: dto.end_time,
    accumulatedActiveSeconds: dto.accumulated_active_seconds,
    energyConsumedKwh: Number(dto.energy_consumed_kwh),
    ratePerKwh: Number(dto.rate_per_kwh),
    estimatedCostInr: Number(dto.estimated_cost),
    finalCostInr: dto.final_cost !== null ? Number(dto.final_cost) : null,
    isSimulated: dto.is_simulated,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function mapQueueEntry(dto: BackendQueueDto): QueueEntryRecord {
  return {
    id: dto.id,
    userId: dto.user_id,
    vehicleId: dto.vehicle_id,
    vehicleLabel: dto.vehicle_label,
    stationId: dto.station_id,
    stationName: dto.station_name,
    preferredChargerType: dto.preferred_charger_type,
    status: dto.status,
    position: dto.position,
    joinedAt: dto.joined_at,
    calledAt: dto.called_at,
    expiresAt: dto.expires_at,
  };
}

export const sessionService = {
  async getSessions(): Promise<ChargingSessionRecord[]> {
    const rows = await httpClient.get<BackendSessionDto[]>('/sessions');
    return rows.map(mapSession);
  },

  async getActiveSession(): Promise<ChargingSessionRecord | null> {
    const dto = await httpClient.get<BackendSessionDto | null>('/sessions/active');
    return dto ? mapSession(dto) : null;
  },

  async createSession(input: {
    vehicleId: string;
    stationId: string;
    chargerId: string;
    startImmediately?: boolean;
    idempotencyKey?: string;
  }): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>('/sessions', {
      vehicle_id: input.vehicleId,
      station_id: input.stationId,
      charger_id: input.chargerId,
      start_immediately: input.startImmediately ?? false,
      idempotency_key: input.idempotencyKey ?? null,
    });
    return mapSession(dto);
  },

  async startSession(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/sessions/${sessionId}/start`,
    );
    return mapSession(dto);
  },

  async pauseSession(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/sessions/${sessionId}/pause`,
    );
    return mapSession(dto);
  },

  async resumeSession(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/sessions/${sessionId}/resume`,
    );
    return mapSession(dto);
  },

  async tickSimulation(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/sessions/${sessionId}/tick`,
    );
    return mapSession(dto);
  },

  async completeSession(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/sessions/${sessionId}/complete`,
    );
    return mapSession(dto);
  },

  async cancelSession(sessionId: string): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/sessions/${sessionId}/cancel`,
    );
    return mapSession(dto);
  },
};

export const queueService = {
  async getUserQueue(): Promise<QueueEntryRecord[]> {
    const rows = await httpClient.get<BackendQueueDto[]>('/queue');
    return rows.map(mapQueueEntry);
  },

  async joinQueue(input: {
    stationId: string;
    vehicleId: string;
    preferredChargerType?: 'AC' | 'DC' | null;
  }): Promise<QueueEntryRecord> {
    const dto = await httpClient.post<BackendQueueDto>('/queue', {
      station_id: input.stationId,
      vehicle_id: input.vehicleId,
      preferred_charger_type: input.preferredChargerType ?? null,
    });
    return mapQueueEntry(dto);
  },

  async cancelQueue(queueId: string): Promise<QueueEntryRecord> {
    const dto = await httpClient.post<BackendQueueDto>(
      `/queue/${queueId}/cancel`,
    );
    return mapQueueEntry(dto);
  },

  async startSessionFromQueue(
    queueId: string,
  ): Promise<ChargingSessionRecord> {
    const dto = await httpClient.post<BackendSessionDto>(
      `/queue/${queueId}/start-session`,
    );
    return mapSession(dto);
  },
};

