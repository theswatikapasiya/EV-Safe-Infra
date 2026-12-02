import { Calendar, Info } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import type { DashboardPeriod } from '@/features/owner-portal/dashboard/types/dashboard.types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';

const PERIOD_OPTIONS: { value: DashboardPeriod; label: string }[] = [
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'last_3_months', label: 'Last 3 Months' },
];

function getContextualGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export interface DashboardGreetingProps {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
}

export function DashboardGreeting({
  period,
  onPeriodChange,
}: DashboardGreetingProps) {
  const { user } = useAuth();
  const greeting = getContextualGreeting();
  const displayName = user?.fullName || user?.email || 'EV Owner';
  const formattedToday = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>
              {greeting}, {displayName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5" aria-hidden="true" />
              <span>{formattedToday}</span>
            </span>
          </div>
          <h1 className="text-page-heading text-foreground">Overview</h1>
          <p className="text-secondary text-muted-foreground">
            Your charging activity, vehicles, and billing overview.
          </p>
        </div>

        {/* Time-Period Selector */}
        <div
          role="group"
          aria-label="Dashboard time period"
          className="inline-flex w-fit flex-wrap items-center gap-1 rounded-md border border-border bg-muted p-1"
        >
          {PERIOD_OPTIONS.map((option) => {
            const active = option.value === period;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onPeriodChange(option.value)}
                className={cn(
                  'cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  active
                    ? 'bg-surface text-foreground shadow-xs'
                    : 'text-secondary-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulated Operations Status Strip */}
      <div className="flex flex-col gap-2 rounded-md border border-border bg-surface px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-secondary-foreground">
          <Badge variant="secondary" className="font-mono text-[10px] tracking-wider">
            SIMULATED TELEMETRY
          </Badge>
          <span className="inline-flex items-center gap-1.5">
            <Info className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              Vehicles, sessions, queue status, and billing records are persisted in the backend database with deterministic charging simulation.
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
