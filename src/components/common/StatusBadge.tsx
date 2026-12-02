import { Badge, type BadgeProps } from '@/components/ui/badge';
import type { SemanticStatus } from '@/types/theme';
import { cn } from '@/utils/cn';

const STATUS_MAP: Record<
  SemanticStatus,
  { label: string; variant: BadgeProps['variant']; dotClass: string }
> = {
  operational: {
    label: 'Operational',
    variant: 'success',
    dotClass: 'bg-success',
  },
  degraded: {
    label: 'Degraded',
    variant: 'warning',
    dotClass: 'bg-warning',
  },
  critical: {
    label: 'Critical',
    variant: 'destructive',
    dotClass: 'bg-destructive',
  },
  maintenance: {
    label: 'Maintenance',
    variant: 'secondary',
    dotClass: 'bg-muted-foreground',
  },
  info: {
    label: 'Informational',
    variant: 'info',
    dotClass: 'bg-info',
  },
};

export interface StatusBadgeProps {
  status: SemanticStatus;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = STATUS_MAP[status];

  return (
    <Badge variant={config.variant} className={cn(className)}>
      <span
        className={cn('size-1.5 rounded-full', config.dotClass)}
        aria-hidden="true"
      />
      {label ?? config.label}
    </Badge>
  );
}

