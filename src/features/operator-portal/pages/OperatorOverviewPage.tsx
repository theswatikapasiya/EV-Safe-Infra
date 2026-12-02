import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  PlugZap,
  Wrench,
  XCircle,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { formatUtcTimestamp } from '@/utils/format';
import { AuditLogTable } from '@/components/command/AuditLogTable';
import { OpsMetricTile } from '@/components/command/OpsMetricTile';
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
import { useOperatorOverview } from '@/features/operator-portal/hooks/useOperatorPortal';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';

export function OperatorOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useOperatorOverview();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={6} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load Operator Overview"
        description={
          error instanceof Error
            ? error.message
            : 'Could not retrieve assigned station metrics.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  const {
    stationSummary,
    chargingOperations,
    alerts,
    recentActivity,
    assignedStations,
  } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Station Operator Command Centre"
        title="Operational Overview"
        description="Live infrastructure metrics scoped strictly to stations assigned to your operator account."
        actions={
          <Button asChild size="sm" variant="outline">
            <Link to={ROUTES.operator.chargers}>
              <PlugZap className="size-3.5" aria-hidden="true" />
              <span>Manage Chargers</span>
            </Link>
          </Button>
        }
      />

      {/* Station & Charger Summary */}
      <section aria-label="Station summary" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
            Station &amp; Charger Summary
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">
            {stationSummary.totalChargers} total bays across{' '}
            {stationSummary.assignedStations} assigned station(s)
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <OpsMetricTile
            label="Assigned Stations"
            value={stationSummary.assignedStations}
            icon={Building2}
          />
          <OpsMetricTile
            label="Operational Stations"
            value={stationSummary.operationalStations}
            tone="success"
            icon={CheckCircle2}
          />
          <OpsMetricTile
            label="Stations With Issues"
            value={stationSummary.stationsWithIssues}
            tone={stationSummary.stationsWithIssues > 0 ? 'warning' : 'default'}
            icon={AlertTriangle}
          />
          <OpsMetricTile
            label="Chargers Available"
            value={stationSummary.chargersOperational}
            helper={`${stationSummary.chargersOccupied} currently occupied`}
            tone="success"
            icon={PlugZap}
          />
          <OpsMetricTile
            label="Chargers Offline"
            value={stationSummary.chargersUnavailable}
            tone={stationSummary.chargersUnavailable > 0 ? 'critical' : 'default'}
            icon={XCircle}
          />
          <OpsMetricTile
            label="In Maintenance"
            value={stationSummary.chargersMaintenance}
            tone={stationSummary.chargersMaintenance > 0 ? 'warning' : 'default'}
            icon={Wrench}
          />
        </div>
      </section>

      {/* Charging Operations Summary */}
      <section aria-label="Charging operations" className="space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
          Charging Operations
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <OpsMetricTile
            label="Active / Open Sessions"
            value={chargingOperations.activeSessions}
            tone="info"
            icon={Activity}
          />
          <OpsMetricTile
            label="Queued Vehicles"
            value={chargingOperations.queuedEntries}
            icon={Clock}
          />
          <OpsMetricTile
            label="Completed Sessions"
            value={chargingOperations.completedSessions}
            tone="success"
            icon={CheckCircle2}
          />
          <OpsMetricTile
            label="Failed Sessions"
            value={chargingOperations.failedSessions}
            tone={chargingOperations.failedSessions > 0 ? 'critical' : 'default'}
            icon={AlertTriangle}
          />
        </div>
      </section>

      {/* Operational Alerts + Assigned Stations */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          aria-label="Operational alerts"
          className="rounded-lg border border-border bg-surface p-5 lg:col-span-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-section-heading text-foreground">
              Operational Alerts
            </h2>
            <Badge variant="outline" className="font-mono text-[10px]">
              {alerts.length} Active
            </Badge>
          </div>

          {alerts.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="size-4 text-success" aria-hidden="true" />}
              title="No active operational alerts"
              description="No chargers are offline/in maintenance and no failed sessions were reported across your assigned stations."
              className="py-8"
            />
          ) : (
            <ul className="divide-y divide-border">
              {alerts.map((alert) => (
                <li key={alert.id} className="space-y-1.5 py-3 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge
                      status={alert.severity === 'critical' ? 'critical' : 'degraded'}
                      label={alert.severity.toUpperCase()}
                    />
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {formatUtcTimestamp(alert.observedAt)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-foreground">
                    {alert.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {alert.stationName} · {alert.detail}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-label="Assigned stations"
          className="rounded-lg border border-border bg-surface p-5 lg:col-span-7"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-section-heading text-foreground">
              Assigned Stations
            </h2>
            <Link
              to={ROUTES.operator.stations}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {assignedStations.length === 0 ? (
            <EmptyState
              icon={<Building2 className="size-4" aria-hidden="true" />}
              title="No stations assigned"
              description="An Administrator must assign charging stations to your operator account before you can manage infrastructure."
              className="py-8"
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Station</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Available Bays</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignedStations.map((station) => (
                    <TableRow key={station.stationId}>
                      <TableCell>
                        <div className="text-xs font-semibold text-foreground">
                          {station.name}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {station.stationId}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {station.city}
                      </TableCell>
                      <TableCell>
                        <StationStatusBadge status={station.operationalStatus} />
                      </TableCell>
                      <TableCell className="text-metric text-right text-xs font-medium text-foreground">
                        {station.availableChargerCount} / {station.chargerCount}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link to={ROUTES.operator.stationDetail(station.stationId)}>
                            Inspect
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>

      {/* Recent Station Activity */}
      <section aria-label="Recent station activity" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-section-heading text-foreground">
            Recent Station Activity
          </h2>
          <Link
            to={ROUTES.operator.activity}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <span>Full Activity Log</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <AuditLogTable
          logs={recentActivity}
          emptyTitle="No recorded station activity yet"
          emptyDescription="Charger status updates and queue advances on your assigned stations will appear here."
        />
      </section>
    </div>
  );
}
