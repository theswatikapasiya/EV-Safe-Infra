import type { LucideIcon } from 'lucide-react';

import { cn } from '@/utils/cn';

export interface OpsMetricTileProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'success' | 'warning' | 'critical' | 'info';
  className?: string;
}

export function OpsMetricTile({
  label,
  value,
  helper,
  icon: Icon,
  tone = 'default',
  className,
}: OpsMetricTileProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-surface p-4 shadow-xs',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          {label}
        </span>
        {Icon ? (
          <Icon
            className={cn(
              'size-4 shrink-0',
              tone === 'success' && 'text-success',
              tone === 'warning' && 'text-warning',
              tone === 'critical' && 'text-destructive',
              tone === 'info' && 'text-info',
              tone === 'default' && 'text-primary',
            )}
            aria-hidden="true"
          />
        ) : null}
      </div>
      <p className="text-metric mt-2 text-2xl font-semibold text-foreground">
        {value}
      </p>
      {helper ? (
        <p className="mt-1 text-[11px] text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  );
}

