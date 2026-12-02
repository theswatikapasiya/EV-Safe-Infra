import { Info, Radar } from 'lucide-react';

import { AuditLogTable } from '@/components/command/AuditLogTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { useAdminSecurityOverview } from '@/features/admin-portal/hooks/useAdminPortal';

const EVENT_CATEGORIES = [
  'Authentication failure',
  'Invalid token',
  'Unauthorized access',
  'Rate-limit trigger',
  'Suspicious API behavior',
  'Validation failure',
  'Privileged action',
  'Integrity violation',
] as const;

export function AdminSecurityEventsPage() {
  const { data, isLoading, isError, error, refetch } =
    useAdminSecurityOverview();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={5} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load Security Events"
        description={
          error instanceof Error
            ? error.message
            : 'Could not retrieve security audit stream.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security Operations · Detection"
        title="Security Events"
        description="Structured security event taxonomy paired with live authentication/authorization audit entries."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-foreground">
              Telemetry Ingestion Boundary
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              Dedicated SIEM Feed: Phase 10+ API Required
            </Badge>
          </div>
          <p className="text-secondary-foreground">{data.eventsModuleNote}</p>
          <p className="font-mono text-[11px] text-muted-foreground">
            Required future endpoints: GET /api/v1/admin/security/events · POST /api/v1/admin/security/events/acknowledge
          </p>
        </div>
      </div>

      <section aria-label="Security event categories" className="rounded-lg border border-border bg-surface p-5">
        <h2 className="text-section-heading text-foreground">
          Monitored Event Categories (Taxonomy)
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {EVENT_CATEGORIES.map((category) => (
            <Badge key={category} variant="secondary" className="font-mono text-[11px]">
              {category}
            </Badge>
          ))}
        </div>
      </section>

      <section aria-label="Persisted auth and security audit entries" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Persisted Auth &amp; Security Audit Entries ({data.recentSecurityAuditLogs.length})
        </h2>
        {data.recentSecurityAuditLogs.length === 0 ? (
          <EmptyState
            icon={<Radar className="size-4" aria-hidden="true" />}
            title="No SIEM or security telemetry events recorded yet"
            description="Dedicated security event correlation is awaiting Phase 10 backend instrumentation. Authentication and authorization audit events appear here once triggered."
          />
        ) : (
          <AuditLogTable logs={data.recentSecurityAuditLogs} showIpColumn />
        )}
      </section>
    </div>
  );
}

