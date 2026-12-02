import { FileSearch, Info } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';

const FINDING_CLASSIFICATIONS = [
  {
    status: 'CONFIRMED',
    description:
      'Experimentally reproduced during authorized Phase 10 Red Team execution with captured request/response evidence.',
  },
  {
    status: 'UNCONFIRMED',
    description:
      'Code-review observation or potential weakness requiring experimental test verification before confirmation.',
  },
  {
    status: 'FIXED',
    description:
      'Previously confirmed weakness remediated and verified via regression testing.',
  },
  {
    status: 'FALSE POSITIVE',
    description:
      'Flagged concern verified experimentally to be properly mitigated by backend controls.',
  },
] as const;

const FINDING_SCHEMA_FIELDS = [
  'Finding ID',
  'Title',
  'Category',
  'Severity',
  'Affected Component',
  'Endpoint',
  'Description',
  'Evidence',
  'Impact',
  'Root Cause',
  'Recommended Remediation',
  'Verification Status',
];

export function AdminSecurityFindingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security Operations · Vulnerability Management"
        title="Security Findings Registry"
        description="Structured registry separating experimentally confirmed vulnerabilities from unconfirmed code-review observations."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-foreground">
              Phase 9.5 Structural Foundation
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              UI Structure Only · Phase 10 Assessment Pending
            </Badge>
          </div>
          <p className="text-secondary-foreground">
            No findings exist yet because Phase 10 vulnerability testing has not started. Required backend APIs: GET/POST/PATCH /api/v1/admin/security/findings.
          </p>
        </div>
      </div>

      <section aria-label="Finding classification definitions" className="grid gap-3 md:grid-cols-2">
        {FINDING_CLASSIFICATIONS.map((item) => (
          <div
            key={item.status}
            className="rounded-lg border border-border bg-surface p-4"
          >
            <Badge variant="outline" className="font-mono text-[10px]">
              {item.status}
            </Badge>
            <p className="mt-2 text-xs text-muted-foreground">{item.description}</p>
          </div>
        ))}
      </section>

      <section aria-label="Finding schema structure" className="rounded-lg border border-border bg-surface p-5">
        <h2 className="text-section-heading text-foreground">
          Supported Finding Record Fields
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {FINDING_SCHEMA_FIELDS.map((field) => (
            <Badge key={field} variant="secondary" className="font-mono text-[10px]">
              {field}
            </Badge>
          ))}
        </div>
      </section>

      <EmptyState
        icon={<FileSearch className="size-4" aria-hidden="true" />}
        title="No security findings recorded"
        description="Vulnerability findings will be populated here only from real Phase 10 assessment executions and verified evidence."
      />
    </div>
  );
}

