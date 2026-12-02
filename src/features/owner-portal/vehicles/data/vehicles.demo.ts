import type {
  ChargingEligibility,
  Vehicle,
  VehicleVerificationStatus,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

export const INITIAL_DEMO_VEHICLES: readonly Vehicle[] = [
  {
    id: 'veh-demo-01',
    manufacturer: 'Tata',
    model: 'Nexon.ev Empowered+ LR',
    registrationNumber: 'MH 12 DEMO 4821',
    vehicleType: 'Electric SUV',
    yearOfManufacture: 2025,
    technicalSpecs: {
      batteryCapacityKwh: 45,
      connectorType: 'CCS2',
      maxChargingPowerKw: 50,
      batteryHealthPercent: 98,
      additionalDetails: 'Primary commuter EV (demo fixture).',
    },
    ownership: {
      ownerName: 'Demo Owner',
      ownershipType: 'Self-owned',
    },
    documentsCount: 2,
    verificationStatus: 'verified',
    registrationDateIso: '2026-11-30',
    updatedAtIso: '2026-12-01T00:00:00Z',
    reviewNote: 'Approved within application demo verification workflow.',
    isDemo: true,
  },
  {
    id: 'veh-demo-02',
    manufacturer: 'MG',
    model: 'ZS EV',
    registrationNumber: 'KA 01 DEMO 7319',
    vehicleType: 'Electric SUV',
    yearOfManufacture: 2024,
    technicalSpecs: {
      batteryCapacityKwh: 50.3,
      connectorType: 'CCS2',
      maxChargingPowerKw: 76,
      batteryHealthPercent: 95,
    },
    ownership: {
      ownerName: 'Demo Owner',
      ownershipType: 'Family-owned',
    },
    documentsCount: 1,
    verificationStatus: 'under_review',
    registrationDateIso: '2026-12-12',
    updatedAtIso: '2026-12-12T09:15:00Z',
    reviewNote: 'Awaiting application workflow review.',
    isDemo: true,
  },
];

export function getChargingEligibility(
  status: VehicleVerificationStatus,
): ChargingEligibility {
  if (status === 'verified') {
    return {
      label: 'Eligible (Demo Workflow)',
      tone: 'eligible',
      explanation:
        'Marked eligible within this frontend demo workflow. Actual charger authorization requires backend integration.',
    };
  }
  if (status === 'rejected') {
    return {
      label: 'Not Eligible',
      tone: 'ineligible',
      explanation:
        'Vehicle registration was rejected in the demo workflow. Update vehicle details and re-submit for review.',
    };
  }
  return {
    label: 'Verification Pending',
    tone: 'pending',
    explanation:
      'Vehicle must complete the application verification workflow before demo charging eligibility is granted.',
  };
}

