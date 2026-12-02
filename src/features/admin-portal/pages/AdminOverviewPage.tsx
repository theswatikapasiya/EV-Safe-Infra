import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  FlaskConical,
  PlugZap,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { formatUtcTimestamp } from '@/utils/format';
import { OpsMetricTile } from '@/components/command/OpsMetricTile';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminOverview } from '@/features/admin-portal/hooks/useAdminPortal';

export function AdminOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useAdminOverview();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={6} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load Admin Overview"
        description={
          error instanceof Error
            ? error.message
            : 'Could not retrieve platform metrics.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  const {
    platformOverview,
    infrastructureOverview,
    applicationHealth,
    securitySummary,
  } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrator & Security Command Centre"
        title="Platform & Security Overview"
        description="Real-time database metrics, infrastructure availability, service health, and persisted security audit signals."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to={ROUTES.admin.auditLogs}>View Audit Logs</Link>
            </Button>
            <Button asChild size="sm">
              <Link to={ROUTES.admin.attackLab}>
                <FlaskConical className="size-3.5" aria-hidden="true" />
                <span>Attack Lab</span>
              </Link>
            </Button>
          </div>
        }
      />

      {/* Platform Overview */}
      <section aria-label="Platform overview" className="space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
          Platform Overview
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          <OpsMetricTile
            label="Total Users"
            value={platformOverview.totalUsers}
            icon={Users}
          />
          <OpsMetricTile
            label="EV Owners"
            value={platformOverview.evOwners}
            tone="info"
          />
          <OpsMetricTile
            label="Operators"
            value={platformOverview.stationOperators}
          />
          <OpsMetricTile
            label="Admins"
            value={platformOverview.administrators}
          />
          <OpsMetricTile
            label="Stations"
            value={platformOverview.totalStations}
            icon={Building2}
          />
          <OpsMetricTile
            label="Chargers"
            value={platformOverview.totalChargers}
            icon={PlugZap}
          />
          <OpsMetricTile
            label="Total Sessions"
            value={platformOverview.totalSessions}
            icon={Activity}
          />
        </div>
      </section>

      {/* Infrastructure Overview */}
      <section aria-label="Infrastructure overview" className="space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
          Infrastructure Status
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <OpsMetricTile
            label="Operational Stations"
            value={infrastructureOverview.operationalStations}
            tone="success"
            icon={CheckCircle2}
          />
          <OpsMetricTile
            label="Unavailable Stations"
            value={infrastructureOverview.unavailableStations}
            tone={infrastructureOverview.unavailableStations > 0 ? 'critical' : 'default'}
            icon={AlertTriangle}
          />
          <OpsMetricTile
            label="Available Chargers"
            value={infrastructureOverview.operationalChargers}
            tone="success"
            icon={PlugZap}
          />
          <OpsMetricTile
            label="Occupied Chargers"
            value={infrastructureOverview.occupiedChargers}
            tone="info"
          />
          <OpsMetricTile
            label="Offline Chargers"
            value={infrastructureOverview.unavailableChargers}
            tone={infrastructureOverview.unavailableChargers > 0 ? 'critical' : 'default'}
          />
          <OpsMetricTile
            label="Maintenance Assets"
            value={infrastructureOverview.maintenanceChargers}
            tone={infrastructureOverview.maintenanceChargers > 0 ? 'warning' : 'default'}
            icon={Wrench}
          />
        </div>
      </section>

      {/* Application Health + Security Summary */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          aria-label="Application health"
          className="rounded-lg border border-border bg-surface p-5 lg:col-span-5"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-section-heading text-foreground">
              Application Health
            </h2>
            <Link
              to={ROUTES.admin.systemHealth}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Details</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2.5">
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <Server className="size-3.5 text-primary" aria-hidden="true" />
                <span>FastAPI Service</span>
              </span>
              <StatusBadge status="operational" label={applicationHealth.apiStatus.toUpperCase()} />
            </div>

            <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2.5">
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <Database className="size-3.5 text-primary" aria-hidden="true" />
                <span>Database Connection</span>
              </span>
              <StatusBadge
                status={
                  applicationHealth.databaseStatus === 'connected'
                    ? 'operational'
                    : 'critical'
                }
                label={applicationHealth.databaseStatus.toUpperCase()}
              />
            </div>

            <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2.5">
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <Activity className="size-3.5 text-primary" aria-hidden="true" />
                <span>Redis Cache / Revocation</span>
              </span>
              <StatusBadge
                status={
                  applicationHealth.redisStatus === 'connected'
                    ? 'operational'
                    : 'degraded'
                }
                label={applicationHealth.redisStatus.toUpperCase()}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground">
              <span>Env: {applicationHealth.environment}</span>
              <span className="font-mono">
                Checked {formatUtcTimestamp(applicationHealth.checkedAt)}
              </span>
            </div>
          </div>
        </section>

        <section
          aria-label="Security summary"
          className="rounded-lg border border-border bg-surface p-5 lg:col-span-7"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-section-heading text-foreground">
                Security Summary
              </h2>
              <Badge variant="outline" className="font-mono text-[10px]">
                Persisted Audit Signals
              </Badge>
            </div>
            <Link
              to={ROUTES.admin.security}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>Security Operations</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <OpsMetricTile
              label="Auth Logins"
              value={securitySummary.recentAuthSuccessCount}
              tone="info"
              icon={ShieldCheck}
              className="bg-background"
            />
            <OpsMetricTile
              label="Failed Logins"
              value={securitySummary.failedLoginAttemptsCount}
              tone={securitySummary.failedLoginAttemptsCount > 0 ? 'warning' : 'default'}
              icon={AlertTriangle}
              className="bg-background"
            />
            <OpsMetricTile
              label="Access Denials (403)"
              value={securitySummary.unauthorizedAccessDenialsCount}
              tone={
                securitySummary.unauthorizedAccessDenialsCount > 0
                  ? 'critical'
                  : 'default'
              }
              icon={ShieldAlert}
              className="bg-background"
            />
            <OpsMetricTile
              label="Privileged Actions"
              value={securitySummary.privilegedActionsCount}
              className="bg-background"
            />
            <OpsMetricTile
              label="Confirmed Findings"
              value={securitySummary.securityFindingsCount}
              helper="Phase 10 not executed"
              className="bg-background"
            />
            <OpsMetricTile
              label="Active Incidents"
              value={securitySummary.activeIncidentsCount}
              helper="Phase 10 workflow"
              className="bg-background"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

