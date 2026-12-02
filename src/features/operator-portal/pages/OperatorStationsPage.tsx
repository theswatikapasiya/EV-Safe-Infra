import * as React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Search } from 'lucide-react';

import { ROUTES } from '@/config/app';
import type { BackendChargerStatus } from '@/services/mappers/commandMappers';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useOperatorStations } from '@/features/operator-portal/hooks/useOperatorPortal';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';

type SortOption = 'name' | 'availability' | 'power';

export function OperatorStationsPage() {
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<BackendChargerStatus | 'ALL'>('ALL');
  const [sortBy, setSortBy] = React.useState<SortOption>('name');

  const { data, isLoading, isError, error, refetch } = useOperatorStations({
    search: search.trim() || undefined,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
  });

  const sortedStations = React.useMemo(() => {
    const items = [...(data ?? [])];
    if (sortBy === 'availability') {
      items.sort((a, b) => b.availableChargerCount - a.availableChargerCount);
    } else if (sortBy === 'power') {
      items.sort((a, b) => b.maxPowerKw - a.maxPowerKw);
    } else {
      items.sort((a, b) => a.name.localeCompare(b.name));
    }
    return items;
  }, [data, sortBy]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Infrastructure Scope"
        title="My Assigned Stations"
        description="View and inspect EV charging stations explicitly assigned to your operator account."
      />

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search station name, ID, or city..."
            aria-label="Search assigned stations"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by operational status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as BackendChargerStatus | 'ALL')
            }
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="OFFLINE">Offline</option>
          </select>

          <select
            aria-label="Sort stations"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="name">Sort: Name (A–Z)</option>
            <option value="availability">Sort: Available Bays</option>
            <option value="power">Sort: Max Power (kW)</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : isError ? (
        <ErrorState
          title="Unable to load assigned stations"
          description={
            error instanceof Error
              ? error.message
              : 'Could not retrieve assigned stations.'
          }
          onRetry={() => void refetch()}
        />
      ) : sortedStations.length === 0 ? (
        <EmptyState
          icon={<Building2 className="size-4" aria-hidden="true" />}
          title="No matching assigned stations"
          description="No assigned stations matched the active search/filter criteria."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Station ID &amp; Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Operational Status</TableHead>
                <TableHead className="text-right">Availability</TableHead>
                <TableHead className="text-right">Max Capacity</TableHead>
                <TableHead>Maintenance</TableHead>
                <TableHead className="text-right">Inspect</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedStations.map((station) => {
                const maintCount = station.chargers.filter(
                  (c) => c.status === 'Maintenance' || c.status === 'Offline',
                ).length;
                return (
                  <TableRow key={station.stationId}>
                    <TableCell>
                      <div className="text-xs font-semibold text-foreground">
                        {station.name}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {station.stationId}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-secondary-foreground">
                      <div>{station.address}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {station.locality}, {station.city}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StationStatusBadge status={station.operationalStatus} />
                    </TableCell>
                    <TableCell className="text-metric text-right text-xs font-medium text-foreground">
                      {station.availableChargerCount} / {station.chargerCount} bays
                    </TableCell>
                    <TableCell className="text-metric text-right text-xs text-foreground">
                      {station.maxPowerKw} kW
                    </TableCell>
                    <TableCell>
                      {maintCount > 0 ? (
                        <Badge variant="warning" className="font-mono text-[10px]">
                          {maintCount} bay(s) down
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          All Healthy
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="secondary">
                        <Link to={ROUTES.operator.stationDetail(station.stationId)}>
                          <span>Details</span>
                          <ArrowRight className="size-3" aria-hidden="true" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
