import * as React from 'react';

import { AuditLogTable } from '@/components/command/AuditLogTable';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import {
  useOperatorActivity,
  useOperatorStations,
} from '@/features/operator-portal/hooks/useOperatorPortal';

export function OperatorActivityPage() {
  const [stationId, setStationId] = React.useState('');
  const { data: stations } = useOperatorStations();
  const { data: logs, isLoading, isError, error, refetch } =
    useOperatorActivity(stationId || undefined);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operational Audit Trail"
        title="Station Activity History"
        description="Real backend operational events recorded across your assigned charging stations."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <select
          aria-label="Filter activity by assigned station"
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
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load operational activity"
          description={
            error instanceof Error ? error.message : 'Could not fetch audit log entries.'
          }
          onRetry={() => void refetch()}
        />
      ) : (
        <AuditLogTable
          logs={logs ?? []}
          emptyTitle="No operational activity recorded"
          emptyDescription="Charger state changes, queue calls, and station authorization checks will appear here."
        />
      )}
    </div>
  );
}

