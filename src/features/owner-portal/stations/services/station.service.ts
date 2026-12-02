import { httpClient } from '@/services/http';
import type {
  Charger,
  ChargerType,
  ChargingStation,
  CompatibilityResult,
  StationFilters,
  StationStatus,
} from '@/features/owner-portal/stations/types/station.types';
import type { ConnectorType } from '@/features/owner-portal/vehicles/types/vehicle.types';

type BackendChargerStatus = 'AVAILABLE' | 'OCCUPIED' | 'OFFLINE' | 'MAINTENANCE';

interface BackendChargerDto {
  id: string;
  station_id: string;
  charger_name: string;
  charger_type: ChargerType;
  power_kw: string | number;
  connector_type: string;
  status: BackendChargerStatus;
}

interface BackendCompatibilityDto {
  status: 'compatible' | 'partial' | 'incompatible';
  label: string;
  matching_chargers_count: number;
  available_matching_chargers_count: number;
  vehicle_verified: boolean;
  note: string;
}

interface BackendStationDto {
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
  compatibility: BackendCompatibilityDto | null;
  updated_at: string;
}

const STATUS_MAP: Record<BackendChargerStatus, StationStatus> = {
  AVAILABLE: 'Available',
  OCCUPIED: 'Occupied',
  OFFLINE: 'Offline',
  MAINTENANCE: 'Maintenance',
};

const BACKEND_STATUS_MAP: Record<StationStatus, BackendChargerStatus> = {
  Available: 'AVAILABLE',
  Occupied: 'OCCUPIED',
  Offline: 'OFFLINE',
  Maintenance: 'MAINTENANCE',
};

export interface StationWithCompatibility {
  station: ChargingStation;
  compatibility: CompatibilityResult | null;
}

function mapCharger(dto: BackendChargerDto): Charger {
  return {
    chargerId: dto.id,
    chargerName: dto.charger_name,
    chargerType: dto.charger_type,
    powerKw: Number(dto.power_kw),
    connectorType: dto.connector_type as ConnectorType,
    status: STATUS_MAP[dto.status],
  };
}

function mapStation(dto: BackendStationDto): StationWithCompatibility {
  const station: ChargingStation = {
    stationId: dto.id,
    name: dto.name,
    operator: dto.operator,
    address: dto.address,
    city: dto.city,
    locality: dto.locality,
    latitude: dto.latitude,
    longitude: dto.longitude,
    description: dto.description,
    operationalStatus: STATUS_MAP[dto.operational_status],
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
    chargers: dto.chargers.map(mapCharger),
    isDemo: true,
  };

  const compatibility: CompatibilityResult | null = dto.compatibility
    ? {
        status: dto.compatibility.status,
        label: dto.compatibility.label,
        matchingChargersCount: dto.compatibility.matching_chargers_count,
        availableMatchingChargersCount:
          dto.compatibility.available_matching_chargers_count,
        vehicleVerified: dto.compatibility.vehicle_verified,
        note: dto.compatibility.note,
      }
    : null;

  return { station, compatibility };
}

export const stationService = {
  async getStations(
    filters?: Partial<StationFilters>,
    vehicleId?: string,
  ): Promise<StationWithCompatibility[]> {
    const params: Record<string, string | number | boolean | undefined> = {
      vehicle_id: vehicleId || undefined,
      q: filters?.query?.trim() || undefined,
      city:
        filters?.city && filters.city !== 'all' ? filters.city : undefined,
      locality:
        filters?.locality && filters.locality !== 'all'
          ? filters.locality
          : undefined,
      connector:
        filters?.connector && filters.connector !== 'all'
          ? filters.connector
          : undefined,
      status:
        filters?.status && filters.status !== 'all'
          ? BACKEND_STATUS_MAP[filters.status]
          : undefined,
      compatible_only: filters?.compatibleOnly || undefined,
    };

    const rows = await httpClient.get<BackendStationDto[]>('/stations', {
      params,
    });
    return rows.map(mapStation);
  },

  async getStationById(
    stationId: string,
    vehicleId?: string,
  ): Promise<StationWithCompatibility | null> {
    const dto = await httpClient.get<BackendStationDto>(
      `/stations/${stationId}`,
      {
        params: {
          vehicle_id: vehicleId || undefined,
        },
      },
    );
    return mapStation(dto);
  },
};
