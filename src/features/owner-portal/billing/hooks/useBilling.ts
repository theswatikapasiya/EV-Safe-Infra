import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/queryKeys';
import { billingService } from '@/features/owner-portal/billing/services/billing.service';

export function useBillingSummary() {
  return useQuery({
    queryKey: queryKeys.billing.summary,
    queryFn: () => billingService.getSummary(),
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: queryKeys.billing.transactions,
    queryFn: () => billingService.getTransactions(),
  });
}

export function useReceipts() {
  return useQuery({
    queryKey: queryKeys.billing.receipts,
    queryFn: () => billingService.getReceipts(),
  });
}

