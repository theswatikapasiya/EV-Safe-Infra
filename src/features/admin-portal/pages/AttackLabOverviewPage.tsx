import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardCheck,
  FlaskConical,
  ListChecks,
  ShieldAlert,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { OpsMetricTile } from '@/components/command/OpsMetricTile';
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
import { useAttackLabStatus } from '@/features/admin-portal/hooks/useAdminPortal';

export function AttackLabOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useAttackLabStatus();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={6} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load Attack Lab"
        description={
          error instanceof Error ? error.message : 'Could not load Attack Lab status.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Privileged Red Team Environment · ADMIN Only"
        title="Attack Lab Overview"
        description="Structured Red Team framework established in Phase 9.5 prior to Phase 10 execution."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to={ROUTES.admin.attackLabTestCases}>Test Cases Schema</Link>
            </Button>
            <Button asChild size="sm">
              <Link to={ROUTES.admin.attackLabCategories}>
                <span>Explore 10 Categories</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        }
      />

      {/* Lab Status Declaration */}
      <div className="rounded-lg border border-warning-border bg-warning-subtle p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="size-5 text-warning" aria-hidden="true" />
            <span className="font-mono text-xs font-bold tracking-wider text-foreground uppercase">
              {data.environmentDesignation}
            </span>
          </div>
          <Badge variant="outline" className="font-mono text-[10px]">
            {data.testsExecuted ? 'TESTS EXECUTED' : 'NOT YET EXECUTED (PHASE 10)'}
          </Badge>
        </div>

        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Target Application</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {data.targetApplication}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Lab Scope</dt>
            <dd className="mt-0.5 font-medium text-foreground">{data.labScope}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Status Notice</dt>
            <dd className="mt-0.5 text-secondary-foreground">{data.phaseNotice}</dd>
          </div>
        </dl>
      </div>

      {/* Metrics */}
      <div className="grid gap-3 sm:grid-cols-3">
        <OpsMetricTile
          label="Framework Categories"
          value={data.totalCategories}
          icon={ListChecks}
        />
        <OpsMetricTile
          label="Registered Test Cases"
          value={data.totalTestCases}
          helper="Test suites populate in Phase 10"
          icon={ClipboardCheck}
        />
        <OpsMetricTile
          label="Execution State"
          value={data.testsExecuted ? 'Active' : 'Not Executed'}
          helper="Phase 9.5 foundation only"
          icon={FlaskConical}
        />
      </div>

      {/* Categories Summary */}
      <section aria-label="Attack categories summary" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Attack Assessment Categories (10)
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Target Scope</TableHead>
                <TableHead className="text-right">Test Cases</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Execution</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {String(cat.order).padStart(2, '0')}
                  </TableCell>
                  <TableCell>
                    <div className="text-xs font-semibold text-foreground">
                      {cat.name}
                    </div>
                    <div className="max-w-md text-[11px] text-muted-foreground">
                      {cat.description}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-secondary-foreground">
                    {cat.scope}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {cat.testCaseCount}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status="maintenance" label={cat.status} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {cat.lastExecution ?? 'Never'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}

