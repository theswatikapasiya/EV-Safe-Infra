import type {
  ChargingSessionRecord,
  QueueEntryRecord,
  QueueStatus,
  SessionStatus,
} from '@/features/owner-portal/sessions/types/session.types';
import type {
  Charger,
  ChargerType,
  ChargingStation,
  StationStatus,
} from '@/features/owner-portal/stations/types/station.types';
import type { ConnectorType } from '@/features/owner-portal/vehicles/types/vehicle.types';

export type BackendChargerStatus = 'AVAILABLE' | 'OCCUPIED' | 'OFFLINE' | 'MAINTENANCE';
export type AuditCategory = 'AUTH' | 'OPERATIONS' | 'ADMIN' | 'SECURITY';
export type AuditResult = 'SUCCESS' | 'FAILURE' | 'DENIED';

export interface BackendChargerDto {
  id: string;
  station_id: string;
  charger_name: string;
  charger_type: ChargerType;
  power_kw: string | number;
  connector_type: string;
  status: BackendChargerStatus;
}

export interface BackendStationDto {
  id: string;
  name: string;
  operator: string;
  address: string;
  city: string;
  locality: string;
  latitude: number;
  longitude: number;
  description: string;
  operational_status: BackendChargerStatus;
  operating_hours_mode: '24_7' | 'scheduled' | 'limited';
  operating_hours_label: string;
  ac_price_per_kwh: string | number | null;
  dc_price_per_kwh: string | number | null;
  starting_price_per_kwh: string | number;
  amenities: string[];
  rating: number | null;
  is_demo: boolean;
  charger_count: number;
  available_charger_count: number;
  max_power_kw: string | number;
  connector_types: string[];
  chargers: BackendChargerDto[];
  updated_at: string;
}

export interface BackendSessionDto {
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

export interface BackendQueueDto {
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

export interface BackendOperatorChargerDto {
  id: string;
  station_id: string;
  station_name: string;
  charger_name: string;
  charger_type: ChargerType;
  connector_type: string;
  power_kw: string | number;
  status: BackendChargerStatus;
  current_session_id: string | null;
  current_session_status: SessionStatus | null;
  maintenance_status: 'NORMAL' | 'MAINTENANCE' | 'OFFLINE';
  updated_at: string;
}

export interface OperatorChargerRecord {
  id: string;
  stationId: string;
  stationName: string;
  chargerName: string;
  chargerType: ChargerType;
  connectorType: string;
  powerKw: number;
  status: BackendChargerStatus;
  currentSessionId: string | null;
  currentSessionStatus: SessionStatus | null;
  maintenanceStatus: 'NORMAL' | 'MAINTENANCE' | 'OFFLINE';
  updatedAt: string;
}

export interface BackendAuditLogDto {
  id: string;
  actor_user_id: string | null;
  actor_email: string;
  actor_role: string;
  action: string;
  category: AuditCategory;
  resource_type: string;
  resource_id: string;
  station_id: string | null;
  result: AuditResult;
  detail: string;
  ip_address: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actorUserId: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  category: AuditCategory;
  resourceType: string;
  resourceId: string;
  stationId: string | null;
  result: AuditResult;
  detail: string;
  ipAddress: string | null;
  createdAt: string;
}

const CHARGER_STATUS_UI_MAP: Record<BackendChargerStatus, StationStatus> = {
  AVAILABLE: 'Available',
  OCCUPIED: 'Occupied',
  OFFLINE: 'Offline',
  MAINTENANCE: 'Maintenance',
};

export function mapChargerDto(dto: BackendChargerDto): Charger {
  return {
    chargerId: dto.id,
    chargerName: dto.charger_name,
    chargerType: dto.charger_type,
    powerKw: Number(dto.power_kw),
    connectorType: dto.connector_type as ConnectorType,
    status: CHARGER_STATUS_UI_MAP[dto.status],
  };
}

export function mapStationDto(dto: BackendStationDto): ChargingStation {
  return {
    stationId: dto.id,
    name: dto.name,
    operator: dto.operator,
    address: dto.address,
    city: dto.city,
    locality: dto.locality,
    latitude: dto.latitude,
    longitude: dto.longitude,
    description: dto.description,
    operationalStatus: CHARGER_STATUS_UI_MAP[dto.operational_status],
    chargerCount: dto.charger_count,
    availableChargerCount: dto.available_charger_count,
    maxPowerKw: Number(dto.max_power_kw),
    connectorTypes: dto.connector_types as ConnectorType[],
    pricing: {
      acPerKwhInr:
        dto.ac_price_per_kwh !== null ? Number(dto.ac_price_per_kwh) : undefined,
      dcPerKwhInr:
        dto.dc_price_per_kwh !== null ? Number(dto.dc_price_per_kwh) : undefined,
      startingPerKwhInr: Number(dto.starting_price_per_kwh),
    },
    amenities: dto.amenities,
    operatingHours: {
      mode: dto.operating_hours_mode,
      label: dto.operating_hours_label,
    },
    lastUpdated: `Updated ${dto.updated_at.slice(0, 10)}`,
    rating: dto.rating ?? undefined,
    chargers: dto.chargers.map(mapChargerDto),
    isDemo: true,
  };
}

export function mapSessionDto(dto: BackendSessionDto): ChargingSessionRecord {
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

export function mapQueueDto(dto: BackendQueueDto): QueueEntryRecord {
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

export function mapOperatorChargerDto(
  dto: BackendOperatorChargerDto,
): OperatorChargerRecord {
  return {
    id: dto.id,
    stationId: dto.station_id,
    stationName: dto.station_name,
    chargerName: dto.charger_name,
    chargerType: dto.charger_type,
    connectorType: dto.connector_type,
    powerKw: Number(dto.power_kw),
    status: dto.status,
    currentSessionId: dto.current_session_id,
    currentSessionStatus: dto.current_session_status,
    maintenanceStatus: dto.maintenance_status,
    updatedAt: dto.updated_at,
  };
}

export function mapAuditLogDto(dto: BackendAuditLogDto): AuditLogRecord {
  return {
    id: dto.id,
    actorUserId: dto.actor_user_id,
    actorEmail: dto.actor_email,
    actorRole: dto.actor_role,
    action: dto.action,
    category: dto.category,
    resourceType: dto.resource_type,
    resourceId: dto.resource_id,
    stationId: dto.station_id,
    result: dto.result,
    detail: dto.detail,
    ipAddress: dto.ip_address,
    createdAt: dto.created_at,
  };
}

