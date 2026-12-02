import { StatusBadge } from '@/components/common/StatusBadge';
import type { StationStatus } from '@/features/owner-portal/stations/types/station.types';
import type { SemanticStatus } from '@/types/theme';

const STATUS_MAP: Record<StationStatus, SemanticStatus> = {
  Available: 'operational',
  Occupied: 'degraded',
  Offline: 'maintenance',
  Maintenance: 'critical',
};

export interface StationStatusBadgeProps {
  status: StationStatus;
  className?: string;
}

export function StationStatusBadge({
  status,
  className,
}: StationStatusBadgeProps) {
  return (
    <StatusBadge
      status={STATUS_MAP[status]}
      label={status}
      className={className}
    />
  );
}

