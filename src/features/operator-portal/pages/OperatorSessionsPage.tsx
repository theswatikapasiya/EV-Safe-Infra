import * as React from 'react';
import { Activity, Eye } from 'lucide-react';

import { formatEnergyKwh, formatInr, formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useOperatorSessions,
  useOperatorStations,
} from '@/features/operator-portal/hooks/useOperatorPortal';
import type {
  ChargingSessionRecord,
  SessionStatus,
} from '@/features/owner-portal/sessions/types/session.types';

const FILTER_STATUSES: Array<{ value: SessionStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'QUEUED', label: 'Queued' },
  { value: 'REQUESTED', label: 'Requested' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function OperatorSessionsPage() {
  const [stationId, setStationId] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<SessionStatus | 'ALL'>('ALL');
  const [selectedSession, setSelectedSession] =
    React.useState<ChargingSessionRecord | null>(null);

  const { data: stations } = useOperatorStations();
  const { data: sessions, isLoading, isError, error, refetch } =
    useOperatorSessions({
      stationId: stationId || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
    });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Station Telemetry & Lifecycle"
        title="Charging Sessions"
        description="Inspect charging sessions across your assigned stations. Session termination/control belongs to vehicle owners; operators inspect operational load and bay occupancy."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <select
          aria-label="Filter sessions by station"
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

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by session status">
          {FILTER_STATUSES.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={statusFilter === opt.value ? 'default' : 'outline'}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : isError ? (
        <ErrorState
          title="Unable to load station sessions"
          description={
            error instanceof Error ? error.message : 'Could not load station sessions.'
          }
          onRetry={() => void refetch()}
        />
      ) : !sessions || sessions.length === 0 ? (
        <EmptyState
          icon={<Activity className="size-4" aria-hidden="true" />}
          title="No sessions found"
          description="No charging sessions match the selected station and status filters."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session ID</TableHead>
                <TableHead>Vehicle / Owner Ref</TableHead>
                <TableHead>Station &amp; Charger</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead className="text-right">Duration</TableHead>
                <TableHead className="text-right">Energy</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((sess) => (
                <TableRow key={sess.id}>
                  <TableCell className="font-mono text-xs text-foreground">
                    {sess.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-medium text-foreground">{sess.vehicleLabel}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      Owner: {sess.userId.slice(0, 8)}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <div>{sess.stationName}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {sess.chargerId} ({sess.connectorType})
                    </div>
                  </TableCell>
                  <TableCell className="text-metric whitespace-nowrap text-xs text-muted-foreground">
                    {sess.startTime ? formatUtcTimestamp(sess.startTime) : 'Not started'}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {Math.round(sess.accumulatedActiveSeconds / 60)} min
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {formatEnergyKwh(sess.energyConsumedKwh)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        sess.status === 'COMPLETED'
                          ? 'operational'
                          : sess.status === 'FAILED'
                            ? 'critical'
                            : sess.status === 'CANCELLED'
                              ? 'degraded'
                              : 'info'
                      }
                      label={sess.status}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedSession(sess)}
                    >
                      <Eye className="size-3" aria-hidden="true" />
                      <span>Inspect</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={Boolean(selectedSession)}
        onOpenChange={(open) => {
          if (!open) setSelectedSession(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Charging Session Inspection</DialogTitle>
            <DialogDescription>
              Read-only operational view of server-authoritative session metrics.
            </DialogDescription>
          </DialogHeader>
          {selectedSession ? (
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Session ID</dt>
                <dd className="font-mono text-foreground">{selectedSession.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-mono font-semibold text-foreground">
                  {selectedSession.status}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Vehicle</dt>
                <dd className="text-foreground">{selectedSession.vehicleLabel}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Station / Charger</dt>
                <dd className="text-foreground">
                  {selectedSession.stationId} · {selectedSession.chargerId}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Effective Power</dt>
                <dd className="text-metric text-foreground">
                  {selectedSession.effectivePowerKw} kW (bay {selectedSession.chargerPowerKw} kW)
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Energy / Simulated Cost</dt>
                <dd className="text-metric text-foreground">
                  {formatEnergyKwh(selectedSession.energyConsumedKwh)} ·{' '}
                  {formatInr(selectedSession.finalCostInr ?? selectedSession.estimatedCostInr)}
                </dd>
              </div>
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
