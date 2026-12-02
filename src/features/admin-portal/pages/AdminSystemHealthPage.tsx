import { Activity, Database, RefreshCw, Server, ShieldCheck } from 'lucide-react';

import { formatUtcTimestamp } from '@/utils/format';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { useAdminSystemHealth } from '@/features/admin-portal/hooks/useAdminPortal';

export function AdminSystemHealthPage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useAdminSystemHealth();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={4} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load System Health"
        description={
          error instanceof Error ? error.message : 'Could not inspect service health.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Diagnostics"
        title="System Health"
        description="Backend-reported API, database, Redis, and Alembic migration status. Connection strings and secrets are omitted."
        actions={
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>{isFetching ? 'Checking...' : 'Re-check Health'}</span>
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
              <Server className="size-4 text-primary" aria-hidden="true" />
              <span>FastAPI API v1</span>
            </span>
            <StatusBadge status="operational" label={data.apiStatus.toUpperCase()} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Version {data.appVersion} · Environment:{' '}
            <span className="font-mono text-foreground">{data.environment}</span>
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
              <Database className="size-4 text-primary" aria-hidden="true" />
              <span>Database Engine</span>
            </span>
            <StatusBadge
              status={data.databaseStatus === 'connected' ? 'operational' : 'critical'}
              label={data.databaseStatus.toUpperCase()}
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Alembic Revision:{' '}
            <span className="font-mono text-foreground">
              {data.migrationRevision ?? 'N/A (check migrations)'}
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
              <Activity className="size-4 text-primary" aria-hidden="true" />
              <span>Redis Coordination</span>
            </span>
            <StatusBadge
              status={data.redisStatus === 'connected' ? 'operational' : 'degraded'}
              label={data.redisStatus.toUpperCase()}
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {data.redisStatus === 'connected'
              ? 'Active token revocation store connected.'
              : 'Redis offline; token revocation falls back to local process cache.'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          <span>Sanitized telemetry endpoint — credentials and DSNs are never serialized.</span>
        </span>
        <span className="font-mono">{formatUtcTimestamp(data.checkedAt)}</span>
      </div>
    </div>
  );
}

