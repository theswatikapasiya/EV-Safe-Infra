import { FileSearch } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';

export function AttackLabFindingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attack Lab · Confirmed Weaknesses"
        title="Attack Lab Findings"
        description="Experimentally reproduced findings produced by executed Red Team test cases."
      />

      <div className="rounded-lg border border-border bg-surface p-4 text-xs text-muted-foreground">
        Classifications:{' '}
        <Badge variant="outline" className="mr-1 font-mono text-[10px]">CONFIRMED</Badge>
        <Badge variant="outline" className="mr-1 font-mono text-[10px]">UNCONFIRMED</Badge>
        <Badge variant="outline" className="mr-1 font-mono text-[10px]">FIXED</Badge>
        <Badge variant="outline" className="font-mono text-[10px]">FALSE POSITIVE</Badge>
      </div>

      <EmptyState
        icon={<FileSearch className="size-4" aria-hidden="true" />}
        title="No Attack Lab findings yet"
        description="Confirmed findings with request/response evidence will appear here after Phase 10 test executions."
      />
    </div>
  );
}

