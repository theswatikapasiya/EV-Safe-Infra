import * as React from 'react';
import { Activity, IndianRupee, Zap } from 'lucide-react';

import { formatEnergyKwh, formatInr } from '@/utils/format';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { ActivityFeed } from '@/features/owner-portal/dashboard/components/ActivityFeed';
import { ChargingStatus } from '@/features/owner-portal/dashboard/components/ChargingStatus';
import { DashboardGreeting } from '@/features/owner-portal/dashboard/components/DashboardGreeting';
import { EnergyUsageChart } from '@/features/owner-portal/dashboard/components/EnergyUsageChart';
import { MetricCard } from '@/features/owner-portal/dashboard/components/MetricCard';
import { QuickActions } from '@/features/owner-portal/dashboard/components/QuickActions';
import { RecentSessions } from '@/features/owner-portal/dashboard/components/RecentSessions';
import { SpendingSummary } from '@/features/owner-portal/dashboard/components/SpendingSummary';
import { VehicleOverview } from '@/features/owner-portal/dashboard/components/VehicleOverview';
import { useOwnerDashboard } from '@/features/owner-portal/dashboard/hooks/useOwnerDashboard';
import type { DashboardPeriod } from '@/features/owner-portal/dashboard/types/dashboard.types';

export function DashboardPage() {
  const [period, setPeriod] = React.useState<DashboardPeriod>('this_month');

  const { data, isLoading, isError, refetch } = useOwnerDashboard(period);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardGreeting
        period={period}
        onPeriodChange={setPeriod}
      />

      {isLoading && !data ? (
        <LoadingState variant="skeleton" rows={5} />
      ) : isError || !data ? (
        <ErrorState
          title="Unable to load owner overview"
          description="An error occurred while preparing dashboard summary data."
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="space-y-6">
          {/* Primary Operational Row: Vehicle Overview + Charging Status */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <VehicleOverview vehicle={data.vehicle} />
            </div>
            <div className="lg:col-span-5">
              <ChargingStatus activeSession={data.activeSession} />
            </div>
          </div>

          {/* Key Metrics Specification Strip + Spending Summary */}
          <div className="grid gap-5 lg:grid-cols-12">
            <section
              aria-label="Key charging metrics"
              className="grid divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface shadow-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7"
            >
              <MetricCard
                label="Energy Consumed"
                value={formatEnergyKwh(data.metrics.totalEnergyKwh)}
                helper="Derived from period sessions"
                icon={Zap}
              />
              <MetricCard
                label="Charging Spend"
                value={formatInr(data.metrics.totalSpendInr)}
                helper="Total period charges (INR)"
                icon={IndianRupee}
              />
              <MetricCard
                label="Charging Sessions"
                value={String(data.metrics.sessionCount)}
                helper={`${data.spendingSummary.completedSessionCount} completed`}
                icon={Activity}
              />
            </section>

            <div className="lg:col-span-5">
              <SpendingSummary
                period={data.period}
                summary={data.spendingSummary}
              />
            </div>
          </div>

          {/* Energy Visualization + Quick Actions / Recent Activity */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <EnergyUsageChart
                period={data.period}
                data={data.energyUsage}
              />
            </div>

            <div className="space-y-5 lg:col-span-4">
              <QuickActions />
              <ActivityFeed activities={data.activities} />
            </div>
          </div>

          {/* Recent Charging Sessions */}
          <RecentSessions sessions={data.recentSessions} />
        </div>
      )}
    </div>
  );
}
