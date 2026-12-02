import type { LucideIcon } from 'lucide-react';

import { cn } from '@/utils/cn';

export interface MetricCardProps {
  label: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  className?: string;
}

export function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
  className,
}: MetricCardProps) {
  return (
    <div className={cn('flex flex-col justify-between p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <Icon className="size-4 text-primary" aria-hidden="true" />
      </div>
      <p className="text-metric mt-2.5 text-2xl font-semibold text-foreground">
        {value}
      </p>
      {helper ? (
        <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  );
}

