import type {
  ChargingStation,
  PowerFilterOption,
  PriceFilterOption,
  StationFilters,
  StationSortOption,
} from '@/features/owner-portal/stations/types/station.types';
import { evaluateStationCompatibility } from '@/features/owner-portal/stations/utils/stationCompatibility';
import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';

export const DEFAULT_STATION_FILTERS: StationFilters = {
  query: '',
  city: 'all',
  locality: 'all',
  connector: 'all',
  power: 'all',
  status: 'all',
  priceRange: 'all',
  compatibleOnly: false,
};

export function matchesPowerFilter(
  station: ChargingStation,
  power: PowerFilterOption,
): boolean {
  if (power === 'all') return true;
  if (power === 'ac') {
    return station.chargers.some((c) => c.chargerType === 'AC');
  }
  if (power === 'dc') {
    return station.chargers.some((c) => c.chargerType === 'DC');
  }
  if (power === '0_22') {
    return station.chargers.some((c) => c.powerKw > 0 && c.powerKw <= 22);
  }
  if (power === '22_50') {
    return station.chargers.some((c) => c.powerKw > 22 && c.powerKw <= 50);
  }
  if (power === '50_100') {
    return station.chargers.some((c) => c.powerKw > 50 && c.powerKw <= 100);
  }
  return station.chargers.some((c) => c.powerKw > 100);
}

export function matchesPriceFilter(
  station: ChargingStation,
  priceRange: PriceFilterOption,
): boolean {
  const rate = station.pricing.startingPerKwhInr;
  if (priceRange === 'all') return true;
  if (priceRange === 'under_16') return rate < 16;
  if (priceRange === '16_22') return rate >= 16 && rate <= 22;
  return rate > 22;
}

export function matchesSearchQuery(
  station: ChargingStation,
  rawQuery: string,
): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  return (
    station.name.toLowerCase().includes(query) ||
    station.city.toLowerCase().includes(query) ||
    station.locality.toLowerCase().includes(query) ||
    station.address.toLowerCase().includes(query) ||
    station.stationId.toLowerCase().includes(query)
  );
}

export function applyStationFilters(
  stations: readonly ChargingStation[],
  filters: StationFilters,
  selectedVehicle: Vehicle | null = null,
): ChargingStation[] {
  return stations.filter((station) => {
    if (!matchesSearchQuery(station, filters.query)) return false;
    if (filters.city !== 'all' && station.city !== filters.city) return false;
    if (filters.locality !== 'all' && station.locality !== filters.locality) {
      return false;
    }
    if (
      filters.connector !== 'all' &&
      !station.connectorTypes.includes(filters.connector)
    ) {
      return false;
    }
    if (!matchesPowerFilter(station, filters.power)) return false;
    if (
      filters.status !== 'all' &&
      station.operationalStatus !== filters.status
    ) {
      return false;
    }
    if (!matchesPriceFilter(station, filters.priceRange)) return false;

    if (filters.compatibleOnly && selectedVehicle) {
      const compatibility = evaluateStationCompatibility(
        station,
        selectedVehicle,
      );
      if (!compatibility || compatibility.status === 'incompatible') {
        return false;
      }
    }

    return true;
  });
}

export function sortStations(
  stations: readonly ChargingStation[],
  sortBy: StationSortOption,
  selectedVehicle: Vehicle | null = null,
): ChargingStation[] {
  const copy = [...stations];

  if (sortBy === 'lowest_price') {
    return copy.sort(
      (a, b) => a.pricing.startingPerKwhInr - b.pricing.startingPerKwhInr,
    );
  }

  if (sortBy === 'highest_power') {
    return copy.sort((a, b) => b.maxPowerKw - a.maxPowerKw);
  }

  if (sortBy === 'most_available') {
    return copy.sort(
      (a, b) => b.availableChargerCount - a.availableChargerCount,
    );
  }

  // Recommended: prioritize compatible + available chargers + rating
  return copy.sort((a, b) => {
    if (selectedVehicle) {
      const compA = evaluateStationCompatibility(a, selectedVehicle)?.status;
      const compB = evaluateStationCompatibility(b, selectedVehicle)?.status;
      const rank = { compatible: 0, partial: 1, incompatible: 2 };
      const diff =
        (compA ? rank[compA] : 2) - (compB ? rank[compB] : 2);
      if (diff !== 0) return diff;
    }
    if (b.availableChargerCount !== a.availableChargerCount) {
      return b.availableChargerCount - a.availableChargerCount;
    }
    return (b.rating ?? 0) - (a.rating ?? 0);
  });
}

export function getAvailableCities(
  stations: readonly ChargingStation[],
): string[] {
  return Array.from(new Set(stations.map((s) => s.city))).sort();
}

export function getLocalitiesForCity(
  stations: readonly ChargingStation[],
  city: string,
): string[] {
  const scoped =
    city === 'all' ? stations : stations.filter((s) => s.city === city);
  return Array.from(new Set(scoped.map((s) => s.locality))).sort();
}

