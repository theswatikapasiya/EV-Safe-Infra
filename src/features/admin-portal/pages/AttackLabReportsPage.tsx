import { FileBarChart2, Info } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';

const REPORT_SECTIONS = [
  'Assessment Summary',
  'Findings Summary',
  'Category Test Coverage',
  'Execution History',
  'Evidence References',
];

export function AttackLabReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attack Lab · Reporting"
        title="Assessment Reports"
        description="Evidence-backed Red Team and Purple Team assessment reports derived solely from completed execution runs."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <p className="text-secondary-foreground">
          Reports are strictly computed from real Phase 10 test executions and verified evidence. Placeholder metrics are intentionally disabled.
        </p>
      </div>

      <section className="rounded-lg border border-border bg-surface p-5">
        <h2 className="text-section-heading text-foreground">
          Generated Report Structure
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {REPORT_SECTIONS.map((sec) => (
            <Badge key={sec} variant="secondary" className="font-mono text-[10px]">
              {sec}
            </Badge>
          ))}
        </div>
      </section>

      <EmptyState
        icon={<FileBarChart2 className="size-4" aria-hidden="true" />}
        title="No assessment reports generated"
        description="Run Phase 10 Attack Lab suites to generate verifiable assessment reports."
      />
    </div>
  );
}

