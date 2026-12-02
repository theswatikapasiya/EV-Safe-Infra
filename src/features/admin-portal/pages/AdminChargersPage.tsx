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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useAdminChargers,
  useUpdateAdminChargerStatus,
} from '@/features/admin-portal/hooks/useAdminPortal';

export function AdminChargersPage() {
  const { pushToast } = useToast();
  const [statusFilter, setStatusFilter] = React.useState<BackendChargerStatus | 'ALL'>('ALL');
  const { data: chargers, isLoading, isError, error, refetch } = useAdminChargers({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
  });
  const updateMutation = useUpdateAdminChargerStatus();

  const handleStatusChange = async (
    chargerId: string,
    targetStatus: BackendChargerStatus,
  ) => {
    const match = chargers?.find((c) => c.id === chargerId);
    if (!match) return;
    try {
      await updateMutation.mutateAsync({
        stationId: match.stationId,
        chargerId,
        status: targetStatus,
      });
      pushToast({
        tone: 'success',
        title: `Charger ${chargerId} updated`,
        description: `Status set to ${targetStatus} and recorded in Audit Logs.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Charger update rejected',
        description: err instanceof Error ? err.message : 'Unable to update charger.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Infrastructure"
        title="Platform Charger Inventory"
        description="Global inventory of charging units across all stations with administrative status controls."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <select
          aria-label="Filter chargers by status"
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
            error instanceof Error ? error.message : 'Could not fetch chargers.'
          }
          onRetry={() => void refetch()}
        />
      ) : !chargers || chargers.length === 0 ? (
        <EmptyState
          icon={<PlugZap className="size-4" aria-hidden="true" />}
          title="No chargers found"
          description="No platform chargers matched the selected status filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Charger</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Type / Connector</TableHead>
                <TableHead className="text-right">Power</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Active Session</TableHead>
                <TableHead>Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chargers.map((ch) => (
                <TableRow key={ch.id}>
                  <TableCell>
                    <div className="font-mono text-xs font-semibold text-foreground">
                      {ch.id}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {ch.chargerName}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div>{ch.stationName}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {ch.stationId}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-foreground">
                    {ch.chargerType} · {ch.connectorType}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {ch.powerKw} kW
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        ch.status === 'AVAILABLE'
                          ? 'operational'
                          : ch.status === 'OCCUPIED'
                            ? 'info'
                            : ch.status === 'MAINTENANCE'
                              ? 'maintenance'
                              : 'critical'
                      }
                      label={ch.status}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {ch.currentSessionId
                      ? `${ch.currentSessionId.slice(0, 8)} (${ch.currentSessionStatus})`
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <ChargerStatusControls
                      charger={ch}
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

