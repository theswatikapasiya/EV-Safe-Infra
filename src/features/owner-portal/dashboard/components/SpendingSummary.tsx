import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

import type {
  DashboardPeriod,
  SpendingSummaryData,
} from '@/features/owner-portal/dashboard/types/dashboard.types';
import { formatInr } from '@/utils/format';
import { cn } from '@/utils/cn';

const PERIOD_LABELS: Record<DashboardPeriod, string> = {
  this_month: 'This Month',
  last_month: 'Last Month',
  last_3_months: 'Last 3 Months',
};

export interface SpendingSummaryProps {
  period: DashboardPeriod;
  summary: SpendingSummaryData;
}

export function SpendingSummary({ period, summary }: SpendingSummaryProps) {
  const hasComparison =
    summary.percentageChange !== null && summary.previousTotalInr !== null;
  const isIncrease = (summary.percentageChange ?? 0) > 0;
  const isDecrease = (summary.percentageChange ?? 0) < 0;

  return (
    <section
      aria-label="Spending summary"
      className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-label uppercase tracking-wider text-muted-foreground">
            Spending Summary · {PERIOD_LABELS[period]}
          </p>
          <p className="text-metric mt-2 text-2xl font-semibold text-foreground">
            {formatInr(summary.totalInr)}
          </p>
        </div>

        {hasComparison ? (
          <div
            className={cn(
              'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium',
              isIncrease
                ? 'border-warning-border bg-warning-subtle text-warning'
                : isDecrease
                  ? 'border-success-border bg-success-subtle text-success'
                  : 'border-border bg-muted text-muted-foreground',
            )}
          >
            {isIncrease ? (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            ) : isDecrease ? (
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
            ) : (
              <Minus className="size-3.5" aria-hidden="true" />
            )}
            <span className="text-metric">
              {summary.percentageChange! > 0 ? '+' : ''}
              {summary.percentageChange}% vs prior period
            </span>
          </div>
        ) : (
          <span className="rounded-sm border border-border bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
            No prior period baseline
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3.5 text-xs">
        <div>
          <p className="text-muted-foreground">Avg. per completed session</p>
          <p className="text-metric mt-0.5 font-semibold text-foreground">
            {summary.averagePerSessionInr !== null
              ? formatInr(summary.averagePerSessionInr)
              : '—'}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Previous period total</p>
          <p className="text-metric mt-0.5 font-semibold text-foreground">
            {summary.previousTotalInr !== null
              ? formatInr(summary.previousTotalInr)
              : 'Unavailable'}
          </p>
        </div>
      </div>
    </section>
  );
}

