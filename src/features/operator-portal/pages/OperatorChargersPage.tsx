import * as React from 'react';
import { PlugZap } from 'lucide-react';

import { useToast } from '@/hooks/useToast';
import type { BackendChargerStatus } from '@/services/mappers/commandMappers';
import { ChargerStatusControls } from '@/components/command/ChargerStatusControls';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useOperatorChargers,
  useOperatorStations,
  useUpdateOperatorChargerStatus,
} from '@/features/operator-portal/hooks/useOperatorPortal';

export function OperatorChargersPage() {
  const { pushToast } = useToast();
  const [stationId, setStationId] = React.useState<string>('');
  const [statusFilter, setStatusFilter] = React.useState<BackendChargerStatus | 'ALL'>('ALL');

  const { data: stations } = useOperatorStations();
  const { data: chargers, isLoading, isError, error, refetch } =
    useOperatorChargers({
      stationId: stationId || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
    });
  const updateMutation = useUpdateOperatorChargerStatus();

  const handleStatusChange = async (
    chargerId: string,
    targetStatus: BackendChargerStatus,
  ) => {
    try {
      await updateMutation.mutateAsync({ chargerId, status: targetStatus });
      pushToast({
        tone: 'success',
        title: `Charger ${chargerId} updated`,
        description: `Status changed to ${targetStatus} and recorded in backend audit logs.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Status update rejected',
        description: err instanceof Error ? err.message : 'Unable to update charger status.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Hardware & Bay Control"
        title="Charger Management"
        description="Manage availability and maintenance states across chargers on your assigned stations. All transitions are validated and logged server-side."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <select
          aria-label="Filter by assigned station"
          value={stationId}
          onChange={(e) => setStationId(e.target.value)}
          className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="">All Assigned Stations</option>
          {(stations ?? []).map((st) => (
            <option key={st.stationId} value={st.stationId}>
              {st.name} ({st.stationId})
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by charger status"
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
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load chargers"
          description={
            error instanceof Error ? error.message : 'Could not fetch assigned chargers.'
          }
          onRetry={() => void refetch()}
        />
      ) : !chargers || chargers.length === 0 ? (
        <EmptyState
          icon={<PlugZap className="size-4" aria-hidden="true" />}
          title="No chargers matched filters"
          description="Adjust your station or status filter, or verify station assignments."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Charger ID</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Type &amp; Connector</TableHead>
                <TableHead className="text-right">Rated Power</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current Session</TableHead>
                <TableHead>Maintenance</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chargers.map((charger) => (
                <TableRow key={charger.id}>
                  <TableCell>
                    <div className="font-mono text-xs font-semibold text-foreground">
                      {charger.id}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {charger.chargerName}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-secondary-foreground">
                    <div>{charger.stationName}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {charger.stationId}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-foreground">
                    {charger.chargerType} · {charger.connectorType}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {charger.powerKw} kW
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        charger.status === 'AVAILABLE'
                          ? 'operational'
                          : charger.status === 'OCCUPIED'
                            ? 'info'
                            : charger.status === 'MAINTENANCE'
                              ? 'maintenance'
                              : 'critical'
                      }
                      label={charger.status}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {charger.currentSessionId
                      ? `${charger.currentSessionId.slice(0, 8)} (${charger.currentSessionStatus})`
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        charger.maintenanceStatus === 'NORMAL'
                          ? 'outline'
                          : charger.maintenanceStatus === 'MAINTENANCE'
                            ? 'warning'
                            : 'destructive'
                      }
                      className="font-mono text-[10px]"
                    >
                      {charger.maintenanceStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <ChargerStatusControls
                      charger={charger}
                      isPending={updateMutation.isPending}
                      onChangeStatus={handleStatusChange}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

