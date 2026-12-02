import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/queryKeys';
import { dashboardService } from '@/features/owner-portal/dashboard/services/dashboard.service';
import type { DashboardPeriod } from '@/features/owner-portal/dashboard/types/dashboard.types';

export function useOwnerDashboard(period: DashboardPeriod) {
  return useQuery({
    queryKey: queryKeys.ownerDashboard(period),
    queryFn: () => dashboardService.getOverview(period),
    placeholderData: (previousData) => previousData,
  });
}
