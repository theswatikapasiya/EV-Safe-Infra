import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

import type {
  DashboardPeriod,
  EnergyUsagePoint,
} from '@/features/owner-portal/dashboard/types/dashboard.types';
import { formatEnergyKwh } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';

const PERIOD_SUBTITLE: Record<DashboardPeriod, string> = {
  this_month: 'Weekly energy consumption for the current month (kWh)',
  last_month: 'Weekly energy consumption for the previous month (kWh)',
  last_3_months: 'Monthly energy consumption trend across the last 3 months (kWh)',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    payload: EnergyUsagePoint;
  }[];
  label?: string;
}

function EnergyTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="text-metric mt-1 font-medium text-primary">
        {formatEnergyKwh(point.energyKwh)}
      </p>
      <p className="mt-0.5 text-muted-foreground">
        {point.sessions} {point.sessions === 1 ? 'session' : 'sessions'}
      </p>
    </div>
  );
}

export interface EnergyUsageChartProps {
  period: DashboardPeriod;
  data: EnergyUsagePoint[];
}

export function EnergyUsageChart({ period, data }: EnergyUsageChartProps) {
  return (
    <section
      aria-label="Energy usage chart"
      className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-section-heading text-foreground">Energy Usage</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {PERIOD_SUBTITLE[period]}
          </p>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          Unit: kWh
        </span>
      </div>

      {data.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<BarChart3 className="size-4" aria-hidden="true" />}
            title="No energy usage recorded"
            description="Energy consumption data will display once charging sessions are available for this period."
          />
        </div>
      ) : (
        <div className="mt-5 h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--border-default)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                unit=" kWh"
                width={64}
              />
              <Tooltip
                cursor={{ fill: 'var(--bg-muted)', opacity: 0.5 }}
                content={<EnergyTooltip />}
              />
              <Bar
                dataKey="energyKwh"
                fill="var(--color-primary)"
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

