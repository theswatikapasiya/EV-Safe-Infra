import { Info, Wrench } from 'lucide-react';

import { useToast } from '@/hooks/useToast';
import type { BackendChargerStatus } from '@/services/mappers/commandMappers';
import { formatUtcTimestamp } from '@/utils/format';
import { AuditLogTable } from '@/components/command/AuditLogTable';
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
  useOperatorMaintenance,
  useUpdateOperatorChargerStatus,
} from '@/features/operator-portal/hooks/useOperatorPortal';

export function OperatorMaintenancePage() {
  const { pushToast } = useToast();
  const { data, isLoading, isError, error, refetch } = useOperatorMaintenance();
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
        description: `Status set to ${targetStatus}.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Unable to update status.',
      });
    }
  };

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={5} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load maintenance data"
        description={
          error instanceof Error ? error.message : 'Could not retrieve maintenance overview.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  const combinedUnits = [
    ...data.chargersUnderMaintenance,
    ...data.unavailableChargers,
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Asset Reliability"
        title="Maintenance & Outage Tracking"
        description="Live maintenance/offline charger states on assigned stations paired with status-change audit logs."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs text-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Backend Scope Disclosure</span>
            <Badge variant="outline" className="font-mono text-[10px]">
              Work-Order Tickets: UI Structure Only
            </Badge>
          </div>
          <p className="text-secondary-foreground">{data.apiRequirementsNote}</p>
        </div>
      </div>

      <section aria-label="Chargers under maintenance or offline" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Non-Operational &amp; Maintenance Chargers ({combinedUnits.length})
        </h2>

        {combinedUnits.length === 0 ? (
          <EmptyState
            icon={<Wrench className="size-4" aria-hidden="true" />}
            title="No chargers under maintenance or offline"
            description="All assigned chargers are currently operational (AVAILABLE or OCCUPIED)."
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Station</TableHead>
                  <TableHead>Charger</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Condition / Reason</TableHead>
                  <TableHead>Updated Time</TableHead>
                  <TableHead>Restore / Transition</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {combinedUnits.map((unit) => (
                  <TableRow key={unit.id}>
                    <TableCell className="text-xs">
                      <div className="font-medium text-foreground">{unit.stationName}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">
                        {unit.stationId}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="font-mono font-semibold text-foreground">{unit.id}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {unit.chargerName} · {unit.powerKw} kW
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={unit.status === 'MAINTENANCE' ? 'maintenance' : 'critical'}
                        label={unit.status}
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {unit.status === 'MAINTENANCE'
                        ? 'Charger placed in MAINTENANCE mode (ticket workflow not yet backed by DB)'
                        : 'Charger marked OFFLINE / unavailable'}
                    </TableCell>
                    <TableCell className="text-metric whitespace-nowrap text-xs text-muted-foreground">
                      {formatUtcTimestamp(unit.updatedAt)}
                    </TableCell>
                    <TableCell>
                      <ChargerStatusControls
                        charger={unit}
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
      </section>

      <section aria-label="Maintenance audit history" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Charger Status &amp; Maintenance Audit History
        </h2>
        <AuditLogTable
          logs={data.maintenanceHistory}
          emptyTitle="No charger status changes logged yet"
          emptyDescription="Whenever an operator or admin changes a charger status on an assigned station, the audit event appears here."
        />
      </section>
    </div>
  );
}

