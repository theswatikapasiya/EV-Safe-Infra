import { Info, ShieldAlert } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';

const INCIDENT_STATUSES = [
  'OPEN',
  'INVESTIGATING',
  'CONTAINED',
  'RESOLVED',
  'CLOSED',
] as const;

const INCIDENT_FIELDS = [
  'Incident ID',
  'Title',
  'Severity',
  'Source',
  'Target',
  'Description',
  'Created Timestamp',
  'Status',
  'Evidence',
  'Assigned Analyst',
  'Resolution Notes',
];

export function AdminSecurityIncidentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security Operations · Blue Team"
        title="Incident Management"
        description="Structured incident response foundation for triaging, containing, and resolving confirmed EV infrastructure security incidents."
      />

      <div className="flex items-start gap-3 rounded-lg border border-info-border bg-info-subtle p-4 text-xs">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-foreground">
              Backend Workflow Pending (Phase 10+)
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              UI Structure Only · Zero Fabricated Incidents
            </Badge>
          </div>
          <p className="text-secondary-foreground">
            Incident persistence and analyst triage endpoints (GET/POST/PATCH /api/v1/admin/security/incidents) will be implemented in Phase 10.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-section-heading text-foreground">
            Incident Lifecycle States
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {INCIDENT_STATUSES.map((status) => (
              <Badge key={status} variant="outline" className="font-mono text-[11px]">
                {status}
              </Badge>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-section-heading text-foreground">
            Incident Schema Fields
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {INCIDENT_FIELDS.map((field) => (
              <Badge key={field} variant="secondary" className="font-mono text-[10px]">
                {field}
              </Badge>
            ))}
          </div>
        </section>
      </div>

      <EmptyState
        icon={<ShieldAlert className="size-4" aria-hidden="true" />}
        title="No active security incidents"
        description="Real security incidents will appear here once Phase 10 detection and incident-response APIs are active."
      />
    </div>
  );
}

