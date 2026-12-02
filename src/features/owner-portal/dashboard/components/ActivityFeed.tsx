import type { ComponentType } from 'react';
import {
  BadgeCheck,
  CarFront,
  CheckCircle2,
  History,
  ReceiptText,
} from 'lucide-react';

import type {
  ActivityEventType,
  ActivityItem,
} from '@/features/owner-portal/dashboard/types/dashboard.types';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';

const ACTIVITY_ICONS: Record<
  ActivityEventType,
  ComponentType<{ className?: string }>
> = {
  vehicle_registration: CarFront,
  vehicle_verified: BadgeCheck,
  session_completed: CheckCircle2,
  receipt_generated: ReceiptText,
};

export interface ActivityFeedProps {
  activities: ActivityItem[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <section
      aria-label="Recent activity"
      className="rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-section-heading text-foreground">
          Recent Activity
        </h2>
        <Badge variant="outline" className="font-mono text-[10px]">
          Account Feed
        </Badge>
      </div>

      {activities.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            icon={<History className="size-4" aria-hidden="true" />}
            title="No recent activity"
            description="Account and charging updates will appear here."
            className="py-7"
          />
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {activities.map((item) => {
            const Icon = ACTIVITY_ICONS[item.type];
            return (
              <li key={item.id} className="flex items-start gap-2.5 py-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm bg-accent-subtle text-primary">
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-xs font-medium text-foreground">
                      {item.title}
                    </p>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {item.timestampLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
