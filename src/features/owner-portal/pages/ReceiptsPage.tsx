import * as React from 'react';
import { ReceiptText } from 'lucide-react';

import { ApiError } from '@/types/api';
import { formatEnergyKwh, formatInr, formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';
import { useReceipts } from '@/features/owner-portal/billing/hooks/useBilling';
import type { ReceiptRecord } from '@/features/owner-portal/billing/types/billing.types';

export function ReceiptsPage() {
  const {
    data: receipts = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useReceipts();
  const [selectedReceipt, setSelectedReceipt] =
    React.useState<ReceiptRecord | null>(null);

  return (
    <PageContainer
      title="Charging Receipts"
      description="Access itemized simulated receipts generated for completed charging sessions."
    >
      {isLoading ? (
        <LoadingState variant="skeleton" rows={4} />
      ) : isError ? (
        <ErrorState
          title="Unable to load receipts"
          description={
            error instanceof ApiError
              ? error.message
              : 'Could not retrieve charging receipts from the backend.'
          }
          onRetry={() => void refetch()}
        />
      ) : receipts.length === 0 ? (
        <EmptyState
          icon={<ReceiptText className="size-4" aria-hidden="true" />}
          title="No receipts available yet."
          description="Receipts are generated automatically when simulated charging sessions are completed."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {receipts.map((receipt) => (
            <article
              key={receipt.id}
              className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {receipt.receiptNumber}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      SIMULATED
                    </Badge>
                    <StatusBadge status="operational" label={receipt.status} />
                  </div>
                </div>

                <h2 className="mt-2.5 text-sm font-semibold text-foreground">
                  {receipt.stationName}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {receipt.vehicleLabel} · {receipt.chargerName}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Energy Consumed</p>
                    <p className="text-metric mt-0.5 font-semibold text-foreground">
                      {formatEnergyKwh(receipt.energyConsumedKwh)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Total Amount</p>
                    <p className="text-metric mt-0.5 font-semibold text-foreground">
                      {formatInr(receipt.totalAmountInr)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">
                  {formatUtcTimestamp(receipt.createdAt)}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedReceipt(receipt)}
                >
                  View Receipt
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selectedReceipt)}
        onOpenChange={(open) => {
          if (!open) setSelectedReceipt(null);
        }}
      >
        <DialogContent className="max-w-md">
          {selectedReceipt ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  Receipt {selectedReceipt.receiptNumber}
                </DialogTitle>
                <DialogDescription>
                  {selectedReceipt.stationName} · {selectedReceipt.chargerName}
                </DialogDescription>
              </DialogHeader>

              <dl className="mt-4 space-y-2.5 border-y border-border py-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Vehicle</dt>
                  <dd className="font-medium text-foreground">
                    {selectedReceipt.vehicleLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Energy Delivered</dt>
                  <dd className="text-metric font-medium text-foreground">
                    {formatEnergyKwh(selectedReceipt.energyConsumedKwh)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Applied Tariff</dt>
                  <dd className="text-metric font-medium text-foreground">
                    ₹{selectedReceipt.ratePerKwh.toFixed(2)} / kWh
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Energy Charge</dt>
                  <dd className="text-metric font-medium text-foreground">
                    {formatInr(selectedReceipt.energyChargeInr)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-border pt-2 font-semibold">
                  <dt className="text-foreground">Total (Simulated)</dt>
                  <dd className="text-metric text-foreground">
                    {formatInr(selectedReceipt.totalAmountInr)}
                  </dd>
                </div>
              </dl>

              <p className="mt-2 text-[11px] text-muted-foreground">
                {selectedReceipt.note}
              </p>

              <DialogFooter>
                <DialogClose asChild>
                  <Button size="sm">Close</Button>
                </DialogClose>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
