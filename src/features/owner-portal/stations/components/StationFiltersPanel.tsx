import { X } from 'lucide-react';

import { CONNECTOR_TYPES } from '@/features/owner-portal/vehicles/data/vehicleCatalog';
import type { ConnectorType } from '@/features/owner-portal/vehicles/types/vehicle.types';
import type {
  PowerFilterOption,
  PriceFilterOption,
  StationFilters,
  StationStatus,
} from '@/features/owner-portal/stations/types/station.types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

const SELECT_CLASSES =
  'flex h-9 w-full rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30';

const POWER_OPTIONS: { value: PowerFilterOption; label: string }[] = [
  { value: 'all', label: 'All power levels' },
  { value: 'ac', label: 'AC Charging' },
  { value: 'dc', label: 'DC Fast Charging' },
  { value: '0_22', label: '0–22 kW' },
  { value: '22_50', label: '22–50 kW' },
  { value: '50_100', label: '50–100 kW' },
  { value: '100_plus', label: '100+ kW' },
];

const STATUS_OPTIONS: (StationStatus | 'all')[] = [
  'all',
  'Available',
  'Occupied',
  'Offline',
  'Maintenance',
];

const PRICE_OPTIONS: { value: PriceFilterOption; label: string }[] = [
  { value: 'all', label: 'Any price range' },
  { value: 'under_16', label: 'Under ₹16/kWh' },
  { value: '16_22', label: '₹16 – ₹22/kWh' },
  { value: '22_plus', label: 'Above ₹22/kWh' },
];

export interface StationFiltersPanelProps {
  filters: StationFilters;
  cities: string[];
  localities: string[];
  onChange: (next: StationFilters) => void;
  onReset: () => void;
}

export function StationFiltersPanel({
  filters,
  cities,
  localities,
  onChange,
  onReset,
}: StationFiltersPanelProps) {
  const handleCityChange = (city: string) => {
    onChange({
      ...filters,
      city,
      locality: 'all',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Filters</h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          Clear all
        </Button>
      </div>

      <div className="space-y-3.5">
        {/* City */}
        <div className="space-y-1.5">
          <Label htmlFor="filter-city">City</Label>
          <select
            id="filter-city"
            value={filters.city}
            onChange={(e) => handleCityChange(e.target.value)}
            className={SELECT_CLASSES}
          >
            <option value="all">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Locality */}
        <div className="space-y-1.5">
          <Label htmlFor="filter-locality">Area / Locality</Label>
          <select
            id="filter-locality"
            value={filters.locality}
            onChange={(e) =>
              onChange({ ...filters, locality: e.target.value })
            }
            className={SELECT_CLASSES}
          >
            <option value="all">All areas</option>
            {localities.map((locality) => (
              <option key={locality} value={locality}>
                {locality}
              </option>
            ))}
          </select>
        </div>

        {/* Connector Type */}
        <div className="space-y-1.5">
          <Label htmlFor="filter-connector">Connector Type</Label>
          <select
            id="filter-connector"
            value={filters.connector}
            onChange={(e) =>
              onChange({
                ...filters,
                connector: e.target.value as ConnectorType | 'all',
              })
            }
            className={SELECT_CLASSES}
          >
            <option value="all">All connectors</option>
            {CONNECTOR_TYPES.filter((c) => c.value !== 'Other').map((item) => (
              <option key={item.value} value={item.value}>
                {item.value}
              </option>
            ))}
          </select>
        </div>

        {/* Charger Power */}
        <div className="space-y-1.5">
          <Label htmlFor="filter-power">Charger Power</Label>
          <select
            id="filter-power"
            value={filters.power}
            onChange={(e) =>
              onChange({
                ...filters,
                power: e.target.value as PowerFilterOption,
              })
            }
            className={SELECT_CLASSES}
          >
            {POWER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Availability */}
        <div className="space-y-1.5">
          <Label htmlFor="filter-status">Availability (Demo)</Label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) =>
              onChange({
                ...filters,
                status: e.target.value as StationStatus | 'all',
              })
            }
            className={SELECT_CLASSES}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All statuses' : status}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className="space-y-1.5">
          <Label htmlFor="filter-price">Starting Tariff</Label>
          <select
            id="filter-price"
            value={filters.priceRange}
            onChange={(e) =>
              onChange({
                ...filters,
                priceRange: e.target.value as PriceFilterOption,
              })
            }
            className={SELECT_CLASSES}
          >
            {PRICE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export interface ActiveFilterChipsProps {
  filters: StationFilters;
  onChange: (next: StationFilters) => void;
  onReset: () => void;
}

export function ActiveFilterChips({
  filters,
  onChange,
  onReset,
}: ActiveFilterChipsProps) {
  const chips: { key: string; label: string; clear: () => void }[] = [];

  if (filters.query.trim()) {
    chips.push({
      key: 'query',
      label: `Search: "${filters.query.trim()}"`,
      clear: () => onChange({ ...filters, query: '' }),
    });
  }
  if (filters.city !== 'all') {
    chips.push({
      key: 'city',
      label: `City: ${filters.city}`,
      clear: () => onChange({ ...filters, city: 'all', locality: 'all' }),
    });
  }
  if (filters.locality !== 'all') {
    chips.push({
      key: 'locality',
      label: `Area: ${filters.locality}`,
      clear: () => onChange({ ...filters, locality: 'all' }),
    });
  }
  if (filters.connector !== 'all') {
    chips.push({
      key: 'connector',
      label: `Connector: ${filters.connector}`,
      clear: () => onChange({ ...filters, connector: 'all' }),
    });
  }
  if (filters.power !== 'all') {
    const label =
      POWER_OPTIONS.find((p) => p.value === filters.power)?.label ??
      filters.power;
    chips.push({
      key: 'power',
      label: `Power: ${label}`,
      clear: () => onChange({ ...filters, power: 'all' }),
    });
  }
  if (filters.status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${filters.status}`,
      clear: () => onChange({ ...filters, status: 'all' }),
    });
  }
  if (filters.priceRange !== 'all') {
    const label =
      PRICE_OPTIONS.find((p) => p.value === filters.priceRange)?.label ??
      filters.priceRange;
    chips.push({
      key: 'price',
      label: `Price: ${label}`,
      clear: () => onChange({ ...filters, priceRange: 'all' }),
    });
  }
  if (filters.compatibleOnly) {
    chips.push({
      key: 'compatibleOnly',
      label: 'Compatible only',
      clear: () => onChange({ ...filters, compatibleOnly: false }),
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.clear}
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-border bg-surface px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <span>{chip.label}</span>
          <X className="size-3 text-muted-foreground" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="ml-1 cursor-pointer text-xs font-medium text-primary hover:underline"
      >
        Clear all filters
      </button>
    </div>
  );
}

