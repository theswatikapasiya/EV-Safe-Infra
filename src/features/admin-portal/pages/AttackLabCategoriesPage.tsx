import { ListChecks } from 'lucide-react';

import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { useAttackLabStatus } from '@/features/admin-portal/hooks/useAdminPortal';

export function AttackLabCategoriesPage() {
  const { data, isLoading, isError, error, refetch } = useAttackLabStatus();

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={5} />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load Attack Categories"
        description={
          error instanceof Error ? error.message : 'Could not load framework categories.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attack Lab · Framework"
        title="Attack Categories"
        description="Ten structured security testing domains for Phase 10 Red Team evaluation under the LOCAL AUTHORIZED TEST ENVIRONMENT."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {data.categories.map((cat) => (
          <article
            key={cat.id}
            className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-primary">
                  <ListChecks className="size-3.5" aria-hidden="true" />
                  <span>Category {String(cat.order).padStart(2, '0')}</span>
                </span>
                <StatusBadge status="maintenance" label={cat.status} />
              </div>
              <h2 className="mt-2 text-sm font-semibold text-foreground">
                {cat.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {cat.description}
              </p>
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Scope</span>
                <span className="font-mono text-foreground">{cat.scope}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Registered Test Cases</span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {cat.testCaseCount} cases · Last run: {cat.lastExecution ?? 'None'}
                </Badge>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

