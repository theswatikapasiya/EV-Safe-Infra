import * as React from 'react';
import { ListOrdered, Play } from 'lucide-react';

import { useToast } from '@/hooks/useToast';
import { formatUtcTimestamp } from '@/utils/format';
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
  useOperatorQueue,
  useOperatorStations,
} from '@/features/operator-portal/hooks/useOperatorPortal';

export function OperatorQueuePage() {
  const { pushToast } = useToast();
  const [stationId, setStationId] = React.useState('');
  const [confirmStationId, setConfirmStationId] = React.useState<string | null>(
    null,
  );

  const { data: stations } = useOperatorStations();
  const { data: queueEntries, isLoading, isError, error, refetch } =
    useOperatorQueue(stationId || undefined);
  const advanceMutation = useAdvanceOperatorQueue();

  const waitingStationIds = React.useMemo(() => {
    const ids = new Set<string>();
    for (const entry of queueEntries ?? []) {
      if (entry.status === 'WAITING') {
        ids.add(entry.stationId);
      }
    }
    return Array.from(ids);
  }, [queueEntries]);

  const handleAdvance = async (targetStationId: string) => {
    setConfirmStationId(null);
    try {
      const called = await advanceMutation.mutateAsync(targetStationId);
      pushToast({
        tone: called ? 'success' : 'info',
        title: called ? `Called ${called.vehicleLabel}` : 'No eligible entry called',
        description: called
          ? `Assigned queue entry transitioned to CALLED on ${targetStationId}.`
          : `No waiting entry at ${targetStationId} matched an AVAILABLE charger.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Queue advance failed',
        description: err instanceof Error ? err.message : 'Unable to advance queue.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dispatch & Bay Allocation"
        title="Queue Management"
        description="View waiting and called vehicles across assigned stations. Queue ordering and promotions are strictly server-validated."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4">
        <select
          aria-label="Filter queue by station"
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

        <div className="flex flex-wrap items-center gap-2">
          {waitingStationIds.map((stId) => (
            <Button
              key={stId}
              type="button"
              size="sm"
              disabled={advanceMutation.isPending}
              onClick={() => setConfirmStationId(stId)}
            >
              <Play className="size-3" aria-hidden="true" />
              <span>Advance {stId}</span>
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : isError ? (
        <ErrorState
          title="Unable to load station queues"
          description={
            error instanceof Error ? error.message : 'Could not fetch queue entries.'
          }
          onRetry={() => void refetch()}
        />
      ) : !queueEntries || queueEntries.length === 0 ? (
        <EmptyState
          icon={<ListOrdered className="size-4" aria-hidden="true" />}
          title="No active queue entries"
          description="No vehicles are currently WAITING or CALLED across your assigned stations."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Queue ID</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Vehicle Reference</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Charger Preference</TableHead>
                <TableHead>Request Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {queueEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {entry.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="font-mono text-xs font-semibold text-foreground">
                    {entry.status === 'WAITING' ? `#${entry.position}` : '—'}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-foreground">
                    {entry.vehicleLabel}
                  </TableCell>
                  <TableCell className="text-xs text-secondary-foreground">
                    <div>{entry.stationName}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {entry.stationId}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {entry.preferredChargerType ?? 'Any Compatible'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-metric whitespace-nowrap text-xs text-muted-foreground">
                    {formatUtcTimestamp(entry.joinedAt)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={entry.status === 'CALLED' ? 'operational' : 'info'}
                      label={entry.status}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {confirmStationId ? (
        <ConfirmActionDialog
          open={Boolean(confirmStationId)}
          onOpenChange={(open) => {
            if (!open) setConfirmStationId(null);
          }}
          title={`Advance queue at ${confirmStationId}?`}
          description="The server will promote the next waiting entry whose vehicle connector matches an AVAILABLE charger at this station."
          confirmLabel="Advance Queue"
          isPending={advanceMutation.isPending}
          onConfirm={() => handleAdvance(confirmStationId)}
        />
      ) : null}
    </div>
  );
}
