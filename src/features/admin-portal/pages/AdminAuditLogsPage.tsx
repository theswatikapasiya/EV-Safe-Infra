import * as React from 'react';
import { Search } from 'lucide-react';

import type {
  AuditCategory,
  AuditResult,
} from '@/services/mappers/commandMappers';
import { AuditLogTable } from '@/components/command/AuditLogTable';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Input } from '@/components/ui/input';
import { useAdminAuditLogs } from '@/features/admin-portal/hooks/useAdminPortal';

export function AdminAuditLogsPage() {
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState<AuditCategory | 'ALL'>('ALL');
  const [result, setResult] = React.useState<AuditResult | 'ALL'>('ALL');

  const { data: logs, isLoading, isError, error, refetch } = useAdminAuditLogs({
    search: search.trim() || undefined,
    category: category === 'ALL' ? undefined : category,
    result: result === 'ALL' ? undefined : result,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance & Compliance"
        title="System & Security Audit Logs"
        description="Persistent backend record of authentication events, authorization denials, operator actions, and admin role changes. Credentials and tokens are never logged."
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
            placeholder="Search action, actor, resource..."
            aria-label="Search audit logs"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by audit category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as AuditCategory | 'ALL')
            }
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="ALL">All Categories</option>
            <option value="AUTH">AUTH</option>
            <option value="OPERATIONS">OPERATIONS</option>
            <option value="ADMIN">ADMIN</option>
            <option value="SECURITY">SECURITY</option>
          </select>

          <select
            aria-label="Filter by audit result"
            value={result}
            onChange={(e) => setResult(e.target.value as AuditResult | 'ALL')}
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="ALL">All Results</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="FAILURE">FAILURE</option>
            <option value="DENIED">DENIED</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load Audit Logs"
          description={
            error instanceof Error ? error.message : 'Could not fetch audit logs.'
          }
          onRetry={() => void refetch()}
        />
      ) : (
        <AuditLogTable
          logs={logs ?? []}
          showIpColumn
          emptyTitle="No matching audit log entries"
          emptyDescription="No audit logs matched your current filters."
        />
      )}
    </div>
  );
}

