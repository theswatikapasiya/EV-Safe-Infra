import { ClipboardCheck, Info } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';

const EXECUTION_STATUS_LEGEND = [
  {
    status: 'NOT TESTED' as const,
    tone: 'maintenance' as const,
    meaning: 'Test case has not been executed against the target environment yet.',
  },
  {
    status: 'PASS' as const,
    tone: 'operational' as const,
    meaning:
      'Application security controls behaved as expected and blocked the attack vector.',
  },
  {
    status: 'FAIL' as const,
    tone: 'critical' as const,
    meaning:
      'Security test demonstrated an actual weakness or unauthorized behavior (successful exploitation is NEVER marked PASS).',
  },
  {
    status: 'INCONCLUSIVE' as const,
    tone: 'degraded' as const,
    meaning:
      'Result could not be reliably determined due to environment state or missing preconditions.',
  },
  {
    status: 'BLOCKED' as const,
    tone: 'info' as const,
    meaning:
      'Execution was halted by an external prerequisite, dependency, or scope restriction.',
  },
];

const TEST_CASE_FIELDS = [
  'Test ID',
  'Test Name',
  'Category',
  'Severity',
  'Target Component',
  'Endpoint',
  'Preconditions',
  'Test Objective',
  'Expected Result',
  'Actual Result',
  'Execution Status',
  'Evidence Reference',
  'Remediation Reference',
];

export function AttackLabTestCasesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attack Lab · Test Specifications"
        title="Attack Lab Test Cases"
        description="Standardized security test-case model and result semantics. Test execution begins in Phase 10."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <div className="space-y-1">
          <span className="font-semibold text-foreground">
            Phase 9.5 Test-Case Structure Only
          </span>
          <p className="text-secondary-foreground">
            No attack payloads or test cases are executed in Phase 9.5. Phase 10 will populate persisted suites via POST /api/v1/admin/security/attack-lab/test-cases.
          </p>
        </div>
      </div>

      {/* Semantic Status Legend */}
      <section aria-label="Execution status semantics" className="space-y-3">
        <h2 className="text-section-heading text-foreground">
          Execution Status Semantics
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {EXECUTION_STATUS_LEGEND.map((item) => (
            <div
              key={item.status}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <StatusBadge status={item.tone} label={item.status} />
              <p className="mt-2 text-xs text-muted-foreground">{item.meaning}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Test case schema fields" className="rounded-lg border border-border bg-surface p-5">
        <h2 className="text-section-heading text-foreground">
          Test Case Data Model Fields
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {TEST_CASE_FIELDS.map((field) => (
            <Badge key={field} variant="secondary" className="font-mono text-[10px]">
              {field}
            </Badge>
          ))}
        </div>
      </section>

      <EmptyState
        icon={<ClipboardCheck className="size-4" aria-hidden="true" />}
        title="No security test cases registered yet"
        description="Test cases across all 10 categories will be added and executed during Phase 10."
      />
    </div>
  );
}

