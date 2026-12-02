import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  FileSearch,
  FlaskConical,
  Radar,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { AuditLogTable } from '@/components/command/AuditLogTable';
import { OpsMetricTile } from '@/components/command/OpsMetricTile';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminSecurityOverview } from '@/features/admin-portal/hooks/useAdminPortal';

const SECURITY_SUBSECTIONS = [
  {
    title: 'Security Events',
    description: 'Auth, token, RBAC denial, and SIEM telemetry categories.',
    to: ROUTES.admin.securityEvents,
    icon: Radar,
    badge: 'Audit + Phase 10 Spec',
  },
  {
    title: 'Findings Registry',
    description: 'Confirmed vs. code-review vulnerability tracking.',
    to: ROUTES.admin.securityFindings,
    icon: FileSearch,
    badge: 'Phase 10 Foundation',
  },
  {
    title: 'Incident Response',
    description: 'Structured Blue Team incident lifecycle workflow.',
    to: ROUTES.admin.securityIncidents,
    icon: ShieldAlert,
    badge: 'Phase 10 Foundation',
  },
  {
    title: 'Attack Lab (Red Team)',
    description: 'Privileged local assessment framework (10 categories).',
    to: ROUTES.admin.attackLab,
    icon: FlaskConical,
    badge: 'ADMIN Only',
  },
  {
    title: 'Audit Logs',
    description: 'Persistent backend record of auth & privileged actions.',
    to: ROUTES.admin.auditLogs,
    icon: ScrollText,
    badge: 'Live Database',
  },
];

export function AdminSecurityOverviewPage() {
  const { data, isLoading, isError, error, refetch } =
    useAdminSecurityOverview();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={6} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load Security Operations Overview"
        description={
          error instanceof Error
            ? error.message
            : 'Could not retrieve security overview metrics.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  const { summary, recentSecurityAuditLogs } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security Operations Centre (SOC)"
        title="Security Operations Overview"
        description="Centralized governance hub combining real database audit signals with structured Red/Blue Team module foundations."
        actions={
          <Button asChild size="sm">
            <Link to={ROUTES.admin.attackLab}>
              <FlaskConical className="size-3.5" aria-hidden="true" />
              <span>Open Attack Lab</span>
            </Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <OpsMetricTile
          label="Successful Logins"
          value={summary.recentAuthSuccessCount}
          tone="info"
          icon={ShieldCheck}
        />
        <OpsMetricTile
          label="Failed Logins"
          value={summary.failedLoginAttemptsCount}
          tone={summary.failedLoginAttemptsCount > 0 ? 'warning' : 'default'}
          icon={AlertTriangle}
        />
        <OpsMetricTile
          label="Access Denials (403)"
          value={summary.unauthorizedAccessDenialsCount}
          tone={summary.unauthorizedAccessDenialsCount > 0 ? 'critical' : 'default'}
          icon={ShieldAlert}
        />
        <OpsMetricTile
          label="Privileged Audit Events"
          value={summary.privilegedActionsCount}
          icon={ScrollText}
        />
      </div>

      {/* Security Module Directory */}
      <section aria-label="Security subsections" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SECURITY_SUBSECTIONS.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.to}
              to={mod.to}
              className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary/50 hover:bg-surface-elevated"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-8 items-center justify-center rounded-md bg-accent-subtle text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {mod.badge}
                  </Badge>
                </div>
                <h2 className="mt-3 text-sm font-semibold text-foreground group-hover:text-primary">
                  {mod.title}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {mod.description}
                </p>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                <span>Open Module</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </section>

      <section aria-label="Recent security audit feed" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Recent Authentication &amp; Authorization Audit Feed
        </h2>
        <AuditLogTable
          logs={recentSecurityAuditLogs}
          showIpColumn
          emptyTitle="No security audit events logged yet"
          emptyDescription="Authentication attempts and authorization denials recorded by the backend will appear here."
        />
      </section>
    </div>
  );
}

