import { CreditCard, Info } from 'lucide-react';

import { ApiError } from '@/types/api';
import type { SemanticStatus } from '@/types/theme';
import { formatEnergyKwh, formatInr, formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';
import {
  useBillingSummary,
  useTransactions,
} from '@/features/owner-portal/billing/hooks/useBilling';
import type { TransactionStatus } from '@/features/owner-portal/billing/types/billing.types';

const TX_BADGE_MAP: Record<TransactionStatus, SemanticStatus> = {
  COMPLETED: 'operational',
  PENDING: 'info',
  FAILED: 'critical',
  REFUNDED: 'degraded',
};

export function BillingPage() {
  const { data: summary } = useBillingSummary();
  const {
    data: transactions = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTransactions();

  return (
    <PageContainer
      title="Billing & Transactions"
      description="Server-computed simulated charging expenses and transaction records."
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs text-secondary-foreground">
          <Badge variant="secondary" className="font-mono text-[10px]">
            SIMULATED BILLING
          </Badge>
          <span className="inline-flex items-center gap-1.5">
            <Info className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              All totals are computed server-side using Decimal precision. No real payment gateway or monetary charge occurs.
            </span>
          </span>
        </div>

        {summary ? (
          <section
            aria-label="Billing summary metrics"
            className="grid divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface shadow-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="p-5">
              <p className="text-xs text-muted-foreground">Total Spend (Simulated)</p>
              <p className="text-metric mt-2 text-2xl font-semibold text-foreground">
                {formatInr(summary.totalSpendInr)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-muted-foreground">Total Billed Energy</p>
              <p className="text-metric mt-2 text-2xl font-semibold text-foreground">
                {formatEnergyKwh(summary.totalEnergyKwh)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-muted-foreground">
                Avg. Cost / Completed Session
              </p>
              <p className="text-metric mt-2 text-2xl font-semibold text-foreground">
                {summary.averageCostPerSessionInr !== null
                  ? formatInr(summary.averageCostPerSessionInr)
                  : '—'}
              </p>
            </div>
          </section>
        ) : null}

        {isLoading ? (
          <LoadingState variant="skeleton" rows={4} />
        ) : isError ? (
          <ErrorState
            title="Unable to load transactions"
            description={
              error instanceof ApiError
                ? error.message
                : 'Could not retrieve billing transactions from the backend.'
            }
            onRetry={() => void refetch()}
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="size-4" aria-hidden="true" />}
            title="No transactions available."
            description="Your simulated charging transactions will appear here once a session is completed."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Station</TableHead>
                <TableHead className="text-right">Energy</TableHead>
                <TableHead className="text-right">Rate</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-mono text-xs font-medium text-foreground">
                    {tx.receiptNumber}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatUtcTimestamp(tx.createdAt)}
                  </TableCell>
                  <TableCell className="text-xs text-foreground">
                    {tx.stationName}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {formatEnergyKwh(tx.energyConsumedKwh)}
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-muted-foreground">
                    ₹{tx.ratePerKwh.toFixed(2)}/kWh
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs font-semibold text-foreground">
                    {formatInr(tx.totalAmountInr)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={TX_BADGE_MAP[tx.status]}
                      label={tx.status}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </PageContainer>
  );
}
