import { StatusBadge } from '@/components/common/StatusBadge';
import type { VehicleVerificationStatus } from '@/features/owner-portal/vehicles/types/vehicle.types';
import type { SemanticStatus } from '@/types/theme';

const VERIFICATION_STATUS_CONFIG: Record<
  VehicleVerificationStatus,
  { status: SemanticStatus; label: string }
> = {
  draft: {
    status: 'maintenance',
    label: 'Draft',
  },
  submitted: {
    status: 'info',
    label: 'Submitted',
  },
  under_review: {
    status: 'degraded',
    label: 'Under Review',
  },
  verified: {
    status: 'operational',
    label: 'Verified',
  },
  rejected: {
    status: 'critical',
    label: 'Rejected',
  },
};

export interface VehicleStatusBadgeProps {
  status: VehicleVerificationStatus;
  className?: string;
}

export function VehicleStatusBadge({
  status,
  className,
}: VehicleStatusBadgeProps) {
  const config = VERIFICATION_STATUS_CONFIG[status];

  return (
    <StatusBadge
      status={config.status}
      label={config.label}
      className={className}
    />
  );
}
