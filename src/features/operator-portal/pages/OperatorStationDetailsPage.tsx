import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Play } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { useToast } from '@/hooks/useToast';
import type { BackendChargerStatus } from '@/services/mappers/commandMappers';
import { formatEnergyKwh, formatUtcTimestamp } from '@/utils/format';
import { AuditLogTable } from '@/components/command/AuditLogTable';
import { ChargerStatusControls } from '@/components/command/ChargerStatusControls';
import { ConfirmActionDialog } from '@/components/common/ConfirmActionDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useAdvanceOperatorQueue,
  useOperatorStationDetail,
  useUpdateOperatorChargerStatus,
} from '@/features/operator-portal/hooks/useOperatorPortal';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';

export function OperatorStationDetailsPage() {
  const { stationId = '' } = useParams();
  const { pushToast } = useToast();
  const [confirmAdvance, setConfirmAdvance] = React.useState(false);

  const { data, isLoading, isError, error, refetch } =
    useOperatorStationDetail(stationId);
  const updateChargerMutation = useUpdateOperatorChargerStatus();
  const advanceQueueMutation = useAdvanceOperatorQueue();

  const handleChargerStatus = async (
    chargerId: string,
    targetStatus: BackendChargerStatus,
  ) => {
    try {
      await updateChargerMutation.mutateAsync({
        chargerId,
        status: targetStatus,
      });
      pushToast({
        tone: 'success',
        title: `Charger ${chargerId} updated`,
        description: `Status transitioned to ${targetStatus} and recorded in audit logs.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Charger update failed',
        description: err instanceof Error ? err.message : 'Unable to update charger status.',
      });
    }
  };

  const handleAdvanceQueue = async () => {
    setConfirmAdvance(false);
    try {
      const called = await advanceQueueMutation.mutateAsync(stationId);
      pushToast({
        tone: called ? 'success' : 'info',
        title: called ? 'Queue advanced' : 'No eligible waiting entry',
        description: called
          ? `Called ${called.vehicleLabel} for bay allocation.`
          : 'No waiting driver matched an available charger at this station.',
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Queue advance failed',
        description: err instanceof Error ? err.message : 'Unable to advance queue.',
      });
    }
  };

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={6} />;
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <Button asChild size="sm" variant="outline">
          <Link to={ROUTES.operator.stations}>
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to My Stations</span>
          </Link>
        </Button>
        <ErrorState
          title="Station access error"
          description={
            error instanceof Error
              ? error.message
              : 'You may not be assigned to this station or it does not exist.'
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { station, chargers, activeSessions, queueEntries, maintenanceItems, recentActivity } =
    data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Station ${station.stationId}`}
        title={station.name}
        description={`${station.address}, ${station.locality}, ${station.city}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StationStatusBadge status={station.operationalStatus} />
            <Button asChild size="sm" variant="outline">
              <Link to={ROUTES.operator.stations}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>My Stations</span>
              </Link>
            </Button>
          </div>
        }
      />

      {/* Station Metadata & Amenities */}
      <div className="grid gap-4 rounded-lg border border-border bg-surface p-5 md:grid-cols-3">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-muted-foreground uppercase">
            Location &amp; Coordinates
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-foreground">
            <MapPin className="size-3.5 text-primary" aria-hidden="true" />
            <span>
              {station.latitude.toFixed(4)}, {station.longitude.toFixed(4)}
            </span>
          </p>
          <p className="text-[11px] text-muted-foreground">
            Operator Label: {station.operator}
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-medium text-muted-foreground uppercase">
            Operating Hours &amp; Tariffs
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-foreground">
            <Clock className="size-3.5 text-primary" aria-hidden="true" />
            <span>{station.operatingHours.label}</span>
          </p>
          <p className="text-metric text-[11px] text-muted-foreground">
            AC: {station.pricing.acPerKwhInr ? `INR ${station.pricing.acPerKwhInr}/kWh` : '—'} · DC:{' '}
            {station.pricing.dcPerKwhInr ? `INR ${station.pricing.dcPerKwhInr}/kWh` : '—'}
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-muted-foreground uppercase">
            Amenities
          </p>
          <div className="flex flex-wrap gap-1.5">
            {station.amenities.map((item) => (
              <Badge key={item} variant="secondary" className="text-[10px]">
                {item}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Charger Inventory */}
      <section aria-label="Station charger inventory" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Charger Inventory ({chargers.length})
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Charger</TableHead>
                <TableHead>Type / Connector</TableHead>
                <TableHead className="text-right">Power</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Active Session</TableHead>
                <TableHead>Operational Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chargers.map((ch) => (
                <TableRow key={ch.id}>
                  <TableCell>
                    <div className="text-xs font-semibold text-foreground">
                      {ch.chargerName}
                    </div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {ch.id}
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
                      : 'None'}
                  </TableCell>
                  <TableCell>
                    <ChargerStatusControls
                      charger={ch}
                      isPending={updateChargerMutation.isPending}
                      onChangeStatus={handleChargerStatus}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Active Sessions + Queue */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-label="Station active sessions"
          className="rounded-lg border border-border bg-surface p-5"
        >
          <h2 className="mb-3 text-section-heading text-foreground">
            Open / Active Sessions ({activeSessions.length})
          </h2>
          {activeSessions.length === 0 ? (
            <EmptyState
              title="No active charging sessions"
              description="No open sessions are running at this station."
              className="py-6"
            />
          ) : (
            <ul className="divide-y divide-border text-xs">
              {activeSessions.map((sess) => (
                <li key={sess.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-medium text-foreground">{sess.vehicleLabel}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {sess.chargerId} · {formatEnergyKwh(sess.energyConsumedKwh)}
                    </p>
                  </div>
                  <StatusBadge status="info" label={sess.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-label="Station queue"
          className="rounded-lg border border-border bg-surface p-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-section-heading text-foreground">
              Station Queue ({queueEntries.length})
            </h2>
            <Button
              type="button"
              size="sm"
              disabled={queueEntries.length === 0 || advanceQueueMutation.isPending}
              onClick={() => setConfirmAdvance(true)}
            >
              <Play className="size-3" aria-hidden="true" />
              <span>Advance Queue</span>
            </Button>
          </div>

          {queueEntries.length === 0 ? (
            <EmptyState
              title="Station queue is empty"
              description="No vehicles are waiting or called at this station."
              className="py-6"
            />
          ) : (
            <ul className="divide-y divide-border text-xs">
              {queueEntries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-medium text-foreground">
                      {entry.status === 'WAITING' ? `#${entry.position} · ` : ''}
                      {entry.vehicleLabel}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Joined {formatUtcTimestamp(entry.joinedAt)}
                      {entry.preferredChargerType ? ` · ${entry.preferredChargerType}` : ''}
                    </p>
                  </div>
                  <StatusBadge
                    status={entry.status === 'CALLED' ? 'operational' : 'info'}
                    label={entry.status}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Maintenance Notice & Operational Activity */}
      <section aria-label="Station maintenance summary" className="space-y-2">
        <h2 className="text-section-heading text-foreground">
          Maintenance &amp; Outage Units ({maintenanceItems.length})
        </h2>
        {maintenanceItems.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
            All chargers at this station are currently operational or in active customer use.
          </div>
        ) : (
          <div className="rounded-lg border border-warning-border bg-warning-subtle px-4 py-3 text-xs text-foreground">
            {maintenanceItems.map((m) => `${m.id} (${m.status})`).join(', ')} — manage restoration in the Charger Inventory table above or under Maintenance.
          </div>
        )}
      </section>

      <section aria-label="Station operational history" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Station Operational History
        </h2>
        <AuditLogTable
          logs={recentActivity}
          emptyTitle="No station operational events yet"
          emptyDescription="Charger and queue operations recorded for this station will appear here."
        />
      </section>

      <ConfirmActionDialog
        open={confirmAdvance}
        onOpenChange={setConfirmAdvance}
        title={`Advance queue at ${station.name}?`}
        description="The backend will locate the earliest waiting vehicle matching an AVAILABLE charger and transition it to CALLED."
        confirmLabel="Advance Queue"
        isPending={advanceQueueMutation.isPending}
        onConfirm={handleAdvanceQueue}
      />
    </div>
  );
}
