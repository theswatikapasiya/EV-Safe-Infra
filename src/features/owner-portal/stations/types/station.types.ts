import type { ConnectorType } from '@/features/owner-portal/vehicles/types/vehicle.types';

export type StationStatus = 'Available' | 'Occupied' | 'Offline' | 'Maintenance';

export type ChargerType = 'AC' | 'DC';

export interface Charger {
  chargerId: string;
  chargerName: string;
  chargerType: ChargerType;
  powerKw: number;
  connectorType: ConnectorType;
  status: StationStatus;
}

export interface StationPricing {
  acPerKwhInr?: number;
  dcPerKwhInr?: number;
  startingPerKwhInr: number;
}

export interface StationOperatingHours {
  mode: '24_7' | 'scheduled' | 'limited';
  label: string;
}

export interface ChargingStation {
  stationId: string;
  name: string;
  operator: string;
  address: string;
  city: string;
  locality: string;
  latitude: number;
  longitude: number;
  description: string;
  operationalStatus: StationStatus;
  chargerCount: number;
  availableChargerCount: number;
  maxPowerKw: number;
  connectorTypes: ConnectorType[];
  pricing: StationPricing;
  amenities: string[];
  operatingHours: StationOperatingHours;
  lastUpdated: string;
  rating?: number;
  chargers: Charger[];
  isDemo: true;
}

export type PowerFilterOption =
  | 'all'
  | 'ac'
  | 'dc'
  | '0_22'
  | '22_50'
  | '50_100'
  | '100_plus';

export type PriceFilterOption = 'all' | 'under_16' | '16_22' | '22_plus';

export type StationSortOption =
  | 'recommended'
  | 'lowest_price'
  | 'highest_power'
  | 'most_available';

export interface StationFilters {
  query: string;
  city: string;
  locality: string;
  connector: ConnectorType | 'all';
  power: PowerFilterOption;
  status: StationStatus | 'all';
  priceRange: PriceFilterOption;
  compatibleOnly: boolean;
}

export type CompatibilityStatus =
  | 'compatible'
  | 'partial'
  | 'incompatible';

export interface CompatibilityResult {
  status: CompatibilityStatus;
  label: string;
  matchingChargersCount: number;
  availableMatchingChargersCount: number;
  vehicleVerified: boolean;
  note: string;
}

