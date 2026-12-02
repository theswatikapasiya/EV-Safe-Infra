import * as React from 'react';
import { Activity } from 'lucide-react';

import { formatEnergyKwh, formatInr, formatUtcTimestamp } from '@/utils/format';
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
import { useAdminSessions } from '@/features/admin-portal/hooks/useAdminPortal';
import type { SessionStatus } from '@/features/owner-portal/sessions/types/session.types';

export function AdminSessionsPage() {
  const [statusFilter, setStatusFilter] = React.useState<SessionStatus | 'ALL'>('ALL');
  const { data: sessions, isLoading, isError, error, refetch } = useAdminSessions({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Operations"
        title="Platform Charging Sessions"
        description="Read-only inspection of charging sessions across all stations and owners."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <select
          aria-label="Filter sessions by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as SessionStatus | 'ALL')}
          className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="PAUSED">PAUSED</option>
          <option value="AUTHORIZED">AUTHORIZED</option>
          <option value="QUEUED">QUEUED</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
          <option value="FAILED">FAILED</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load sessions"
          description={
            error instanceof Error ? error.message : 'Could not load sessions.'
          }
          onRetry={() => void refetch()}
        />
      ) : !sessions || sessions.length === 0 ? (
        <EmptyState
          icon={<Activity className="size-4" aria-hidden="true" />}
          title="No charging sessions found"
          description="Charging sessions initiated by verified EV Owners will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session ID</TableHead>
                <TableHead>Station &amp; Charger</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Energy</TableHead>
                <TableHead className="text-right">Simulated Cost</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((sess) => (
                <TableRow key={sess.id}>
                  <TableCell className="font-mono text-xs text-foreground">
                    {sess.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="text-xs">
                    <div>{sess.stationName}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {sess.stationId} · {sess.chargerId}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-foreground">
                    {sess.vehicleLabel}
                  </TableCell>
                  <TableCell className="text-metric whitespace-nowrap text-xs text-muted-foreground">
                    {formatUtcTimestamp(sess.createdAt)}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {formatEnergyKwh(sess.energyConsumedKwh)}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {formatInr(sess.finalCostInr ?? sess.estimatedCostInr)}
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

