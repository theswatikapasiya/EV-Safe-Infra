import * as React from 'react';
import {
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Dialog as RadixDialog } from 'radix-ui';

import { ApiError } from '@/types/api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StationCard } from '@/features/owner-portal/stations/components/StationCard';
import {
  ActiveFilterChips,
  StationFiltersPanel,
} from '@/features/owner-portal/stations/components/StationFiltersPanel';
import { StationLocationPreview } from '@/features/owner-portal/stations/components/StationLocationPreview';
import { VehicleCompatibilityBar } from '@/features/owner-portal/stations/components/VehicleCompatibilityBar';
import { useStations } from '@/features/owner-portal/stations/hooks/useStations';
import type {
  StationFilters,
  StationSortOption,
} from '@/features/owner-portal/stations/types/station.types';
import {
  applyStationFilters,
  DEFAULT_STATION_FILTERS,
  getAvailableCities,
  getLocalitiesForCity,
  sortStations,
} from '@/features/owner-portal/stations/utils/stationFiltering';
import { useVehicles } from '@/features/owner-portal/vehicles/hooks/useVehicles';

const PAGE_SIZE = 6;

const SORT_OPTIONS: { value: StationSortOption; label: string }[] = [
  { value: 'recommended', label: 'Sort: Recommended' },
  { value: 'lowest_price', label: 'Sort: Lowest price' },
  { value: 'highest_power', label: 'Sort: Highest charging speed' },
  { value: 'most_available', label: 'Sort: Most available chargers' },
];

export function StationsPage() {
  const { data: vehicles = [] } = useVehicles();
  const [selectedVehicleId, setSelectedVehicleId] = React.useState<string>('');

  React.useEffect(() => {
    if (vehicles.length === 0) {
      setSelectedVehicleId('');
      return;
    }
    if (!selectedVehicleId || !vehicles.some((v) => v.id === selectedVehicleId)) {
      const preferred =
        vehicles.find((v) => v.verificationStatus === 'verified') ?? vehicles[0];
      setSelectedVehicleId(preferred.id);
    }
  }, [vehicles, selectedVehicleId]);

  const {
    data: stationRecords,
    isLoading,
    isError,
    error,
    refetch,
  } = useStations(selectedVehicleId || undefined);

  const [filters, setFilters] = React.useState<StationFilters>(
    DEFAULT_STATION_FILTERS,
  );
  const [sortBy, setSortBy] = React.useState<StationSortOption>('recommended');
  const [visibleCount, setVisibleCount] = React.useState<number>(PAGE_SIZE);
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);
  const [selectedMapStationId, setSelectedMapStationId] = React.useState<
    string | null
  >(null);

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) ?? null;

  const stations = React.useMemo(
    () => stationRecords?.map((item) => item.station) ?? [],
    [stationRecords],
  );

  const compatibilityByStationId = React.useMemo(() => {
    const map = new Map<
      string,
      NonNullable<NonNullable<typeof stationRecords>[number]['compatibility']>
    >();
    if (stationRecords) {
      for (const item of stationRecords) {
        if (item.compatibility) {
          map.set(item.station.stationId, item.compatibility);
        }
      }
    }
    return map;
  }, [stationRecords]);

  const cities = React.useMemo(() => getAvailableCities(stations), [stations]);
  const localities = React.useMemo(
    () => getLocalitiesForCity(stations, filters.city),
    [stations, filters.city],
  );

  const filteredStations = React.useMemo(() => {
    const filtered = applyStationFilters(stations, filters, selectedVehicle);
    return sortStations(filtered, sortBy, selectedVehicle);
  }, [stations, filters, sortBy, selectedVehicle]);

  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, sortBy, selectedVehicleId]);

  const visibleStations = filteredStations.slice(0, visibleCount);
  const hasMore = visibleCount < filteredStations.length;

  const handleResetFilters = () => {
    setFilters(DEFAULT_STATION_FILTERS);
    setSortBy('recommended');
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-page-heading text-foreground">
              Find Charging Stations
            </h1>
            <Badge variant="secondary" className="font-mono text-[10px]">
              DEMO STATIONS · DB BACKED
            </Badge>
          </div>
          <p className="text-secondary text-muted-foreground">
            Discover charging infrastructure compatible with your vehicle.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResetFilters}
          className="w-fit"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Reset Filters</span>
        </Button>
      </div>

      <VehicleCompatibilityBar
        vehicles={vehicles}
        selectedVehicle={selectedVehicle}
        onSelectVehicleId={setSelectedVehicleId}
        compatibleOnly={filters.compatibleOnly}
        onCompatibleOnlyChange={(checked) =>
          setFilters((prev) => ({ ...prev, compatibleOnly: checked }))
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={filters.query}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, query: e.target.value }))
            }
            placeholder="Search by station name, city, locality, address, or Station ID..."
            aria-label="Search charging stations"
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFilterOpen(true)}
            className="h-9 lg:hidden"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            <span>Filters</span>
          </Button>

          <select
            aria-label="Sort charging stations"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as StationSortOption)}
            className="h-9 flex-1 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground shadow-xs focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30 sm:flex-initial"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ActiveFilterChips
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
      />

      {isLoading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : isError || !stationRecords ? (
        <ErrorState
          title="Unable to load stations"
          description={
            error instanceof ApiError
              ? error.message
              : 'Could not load charging stations from the backend.'
          }
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <aside className="hidden space-y-5 lg:col-span-4 lg:block">
            <div className="rounded-lg border border-border bg-surface p-4 shadow-xs">
              <StationFiltersPanel
                filters={filters}
                cities={cities}
                localities={localities}
                onChange={setFilters}
                onReset={handleResetFilters}
              />
            </div>

            <StationLocationPreview
              stations={filteredStations}
              selectedStationId={selectedMapStationId}
              onSelectStation={(id) => setSelectedMapStationId(id)}
            />
          </aside>

          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Showing{' '}
                <strong className="font-semibold text-foreground">
                  {filteredStations.length}
                </strong>{' '}
                of {stations.length} seeded demo stations
              </span>
              <span className="font-mono text-[11px]">
                Server-Verified Compatibility
              </span>
            </div>

            {filteredStations.length === 0 ? (
              <EmptyState
                icon={<MapPin className="size-4" aria-hidden="true" />}
                title="No matching charging stations"
                description="No stations match your current search or filter criteria."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                  >
                    Clear all filters
                  </Button>
                }
              />
            ) : (
              <>
                <div className="space-y-3.5">
                  {visibleStations.map((station) => (
                    <StationCard
                      key={station.stationId}
                      station={station}
                      compatibility={
                        compatibilityByStationId.get(station.stationId) ?? null
                      }
                      highlighted={selectedMapStationId === station.stationId}
                      onFocusOnMap={(id) => setSelectedMapStationId(id)}
                    />
                  ))}
                </div>

                {hasMore ? (
                  <div className="flex justify-center pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setVisibleCount((prev) => prev + PAGE_SIZE)
                      }
                    >
                      Load More Stations (
                      {filteredStations.length - visibleCount} remaining)
                    </Button>
                  </div>
                ) : null}
              </>
            )}

            <div className="lg:hidden">
              <StationLocationPreview
                stations={filteredStations}
                selectedStationId={selectedMapStationId}
                onSelectStation={(id) => setSelectedMapStationId(id)}
              />
            </div>
          </div>
        </div>
      )}

      <RadixDialog.Root
        open={mobileFilterOpen}
        onOpenChange={setMobileFilterOpen}
      >
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] lg:hidden" />
          <RadixDialog.Content
            aria-label="Station filters"
            className="fixed inset-y-0 right-0 z-50 flex w-80 max-w-[90vw] flex-col border-l border-border bg-surface p-5 shadow-md focus:outline-none lg:hidden"
          >
            <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
              <RadixDialog.Title className="text-sm font-semibold text-foreground">
                Filter Stations
              </RadixDialog.Title>
              <RadixDialog.Close
                aria-label="Close filters"
                className="rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </RadixDialog.Close>
            </div>
            <RadixDialog.Description className="sr-only">
              Filter charging stations by city, locality, connector, power,
              status, and price.
            </RadixDialog.Description>
            <div className="flex-1 overflow-y-auto pr-1">
              <StationFiltersPanel
                filters={filters}
                cities={cities}
                localities={localities}
                onChange={setFilters}
                onReset={handleResetFilters}
              />
            </div>
            <div className="mt-4 border-t border-border pt-3">
              <Button
                type="button"
                className="w-full"
                size="sm"
                onClick={() => setMobileFilterOpen(false)}
              >
                Show {filteredStations.length} Stations
              </Button>
            </div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </div>
  );
}
