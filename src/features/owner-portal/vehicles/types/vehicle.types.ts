export type VehicleVerificationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'verified'
  | 'rejected';

export type VehicleType =
  | 'Electric Car'
  | 'Electric SUV'
  | 'Electric Two-Wheeler'
  | 'Electric Three-Wheeler'
  | 'Other';

export type ConnectorType =
  | 'CCS2'
  | 'Type 2'
  | 'CHAdeMO'
  | 'GB/T'
  | 'Bharat AC001'
  | 'Bharat DC001'
  | 'Other';

export type OwnershipType =
  | 'Self-owned'
  | 'Family-owned'
  | 'Company-owned'
  | 'Leased';

export interface VehicleTechnicalSpecifications {
  batteryCapacityKwh: number;
  connectorType: ConnectorType;
  maxChargingPowerKw: number;
  batteryHealthPercent?: number;
  additionalDetails?: string;
}

export interface OwnershipInformation {
  ownerName: string;
  ownershipType: OwnershipType;
}

/**
 * In-memory demo document metadata selected by the user during registration.
 * Documents are never uploaded to a server or stored permanently in browser storage.
 */
export interface VehicleDocument {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  status: 'selected_demo_only';
}

export interface Vehicle {
  id: string;
  manufacturer: string;
  model: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  yearOfManufacture: number;
  technicalSpecs: VehicleTechnicalSpecifications;
  ownership: OwnershipInformation;
  documentsCount: number;
  verificationStatus: VehicleVerificationStatus;
  registrationDateIso?: string;
  updatedAtIso: string;
  reviewNote?: string;
  isDemo: true;
}

export interface VehicleRegistration {
  manufacturer: string;
  model: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  yearOfManufacture: number;
  technicalSpecs: VehicleTechnicalSpecifications;
  ownership: OwnershipInformation;
  documentsCount: number;
}

export interface VehicleEditInput {
  manufacturer: string;
  model: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  yearOfManufacture: number;
  technicalSpecs: VehicleTechnicalSpecifications;
  ownership: OwnershipInformation;
}

export interface ChargingEligibility {
  label: string;
  tone: 'eligible' | 'pending' | 'ineligible';
  explanation: string;
}

