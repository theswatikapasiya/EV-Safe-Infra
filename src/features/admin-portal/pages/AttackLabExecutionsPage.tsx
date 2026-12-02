import { AlertTriangle, Info } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';

const EXECUTION_COLUMNS = [
  'Execution ID',
  'Test Suite',
  'Start Time',
  'End Time',
  'Environment',
  'Total Tests',
  'Pass',
  'Fail',
  'Inconclusive',
  'Not Tested',
];

export function AttackLabExecutionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attack Lab · Run History"
        title="Attack Lab Executions"
        description="Immutable execution ledger populated strictly when Phase 10 Red Team suites are run."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <p className="text-secondary-foreground">
          Execution rows are created only after authorized Phase 10 runs complete (GET/POST /api/v1/admin/security/attack-lab/executions). No synthetic execution records are generated.
        </p>
      </div>

      <section className="rounded-lg border border-border bg-surface p-5">
        <h2 className="text-section-heading text-foreground">
          Execution Ledger Schema
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EXECUTION_COLUMNS.map((col) => (
            <Badge key={col} variant="outline" className="font-mono text-[10px]">
              {col}
            </Badge>
          ))}
        </div>
      </section>

      <EmptyState
        icon={<AlertTriangle className="size-4" aria-hidden="true" />}
        title="No Attack Lab executions recorded"
        description="No Red Team assessments have been executed in Phase 9.5. Execution summaries will appear here once Phase 10 runs begin."
      />
    </div>
  );
}

