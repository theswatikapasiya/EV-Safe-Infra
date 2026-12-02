import type {
  ChargingEligibility,
  VehicleVerificationStatus,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

export function getChargingEligibility(
  status: VehicleVerificationStatus,
): ChargingEligibility {
  if (status === 'verified') {
    return {
      label: 'Eligible (Workflow Approved)',
      tone: 'eligible',
      explanation:
        'Vehicle is verified in the application workflow and eligible for simulated charging sessions.',
    };
  }
  if (status === 'rejected') {
    return {
      label: 'Not Eligible',
      tone: 'ineligible',
      explanation:
        'Vehicle registration was rejected in the application workflow. Update vehicle details and re-submit for review.',
    };
  }
  return {
    label: 'Verification Pending',
    tone: 'pending',
    explanation:
      'Vehicle must be verified in the application workflow before initiating a charging session.',
  };
}

