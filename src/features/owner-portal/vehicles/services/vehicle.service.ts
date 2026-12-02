import { httpClient } from '@/services/http';
import type {
  ConnectorType,
  OwnershipType,
  Vehicle,
  VehicleEditInput,
  VehicleRegistration,
  VehicleType,
  VehicleVerificationStatus,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

interface BackendVehicleDto {
  id: string;
  owner_user_id: string;
  manufacturer: string;
  model: string;
  registration_number: string;
  vehicle_type: string;
  year_of_manufacture: number;
  battery_capacity_kwh: string | number;
  connector_type: string;
  max_charging_power_kw: string | number;
  battery_health_percent: number | null;
  additional_details: string | null;
  owner_name: string;
  ownership_type: string;
  documents_count: number;
  verification_status:
    | 'DRAFT'
    | 'SUBMITTED'
    | 'UNDER_REVIEW'
    | 'VERIFIED'
    | 'REJECTED';
  review_note: string | null;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

const STATUS_FROM_BACKEND: Record<
  BackendVehicleDto['verification_status'],
  VehicleVerificationStatus
> = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

function mapVehicle(dto: BackendVehicleDto): Vehicle {
  return {
    id: dto.id,
    manufacturer: dto.manufacturer,
    model: dto.model,
    registrationNumber: dto.registration_number,
    vehicleType: dto.vehicle_type as VehicleType,
    yearOfManufacture: dto.year_of_manufacture,
    technicalSpecs: {
      batteryCapacityKwh: Number(dto.battery_capacity_kwh),
      connectorType: dto.connector_type as ConnectorType,
      maxChargingPowerKw: Number(dto.max_charging_power_kw),
      batteryHealthPercent: dto.battery_health_percent ?? undefined,
      additionalDetails: dto.additional_details ?? undefined,
    },
    ownership: {
      ownerName: dto.owner_name,
      ownershipType: dto.ownership_type as OwnershipType,
    },
    documentsCount: dto.documents_count,
    verificationStatus: STATUS_FROM_BACKEND[dto.verification_status],
    registrationDateIso: dto.submitted_at
      ? dto.submitted_at.slice(0, 10)
      : undefined,
    updatedAtIso: dto.updated_at,
    reviewNote: dto.review_note ?? undefined,
    isDemo: true,
  };
}

function toCreatePayload(
  input: VehicleRegistration,
  submitImmediately: boolean,
) {
  return {
    manufacturer: input.manufacturer.trim(),
    model: input.model.trim(),
    registration_number: input.registrationNumber.trim(),
    vehicle_type: input.vehicleType,
    year_of_manufacture: input.yearOfManufacture,
    battery_capacity_kwh: input.technicalSpecs.batteryCapacityKwh,
    connector_type: input.technicalSpecs.connectorType,
    max_charging_power_kw: input.technicalSpecs.maxChargingPowerKw,
    battery_health_percent:
      input.technicalSpecs.batteryHealthPercent ?? null,
    additional_details:
      input.technicalSpecs.additionalDetails?.trim() || null,
    owner_name: input.ownership.ownerName.trim(),
    ownership_type: input.ownership.ownershipType,
    documents_count: input.documentsCount,
    submit_immediately: submitImmediately,
  };
}

export const vehicleService = {
  async getVehicles(): Promise<Vehicle[]> {
    const rows = await httpClient.get<BackendVehicleDto[]>('/vehicles');
    return rows.map(mapVehicle);
  },

  async getVehicleById(id: string): Promise<Vehicle | null> {
    const dto = await httpClient.get<BackendVehicleDto>(`/vehicles/${id}`);
    return mapVehicle(dto);
  },

  async createVehicleDraft(input: VehicleRegistration): Promise<Vehicle> {
    const dto = await httpClient.post<BackendVehicleDto>(
      '/vehicles',
      toCreatePayload(input, false),
    );
    return mapVehicle(dto);
  },

  async submitVehicleForVerification(
    input: VehicleRegistration,
  ): Promise<Vehicle> {
    const dto = await httpClient.post<BackendVehicleDto>(
      '/vehicles',
      toCreatePayload(input, true),
    );
    return mapVehicle(dto);
  },

  async submitExistingDraft(id: string): Promise<Vehicle> {
    const dto = await httpClient.post<BackendVehicleDto>(
      `/vehicles/${id}/submit`,
    );
    return mapVehicle(dto);
  },

  async updateVehicle(id: string, input: VehicleEditInput): Promise<Vehicle> {
    const dto = await httpClient.patch<BackendVehicleDto>(`/vehicles/${id}`, {
      manufacturer: input.manufacturer.trim(),
      model: input.model.trim(),
      registration_number: input.registrationNumber.trim(),
      vehicle_type: input.vehicleType,
      year_of_manufacture: input.yearOfManufacture,
      battery_capacity_kwh: input.technicalSpecs.batteryCapacityKwh,
      connector_type: input.technicalSpecs.connectorType,
      max_charging_power_kw: input.technicalSpecs.maxChargingPowerKw,
      battery_health_percent:
        input.technicalSpecs.batteryHealthPercent ?? null,
      additional_details:
        input.technicalSpecs.additionalDetails?.trim() || null,
      owner_name: input.ownership.ownerName.trim(),
      ownership_type: input.ownership.ownershipType,
    });
    return mapVehicle(dto);
  },

  async deleteVehicle(id: string): Promise<void> {
    await httpClient.delete(`/vehicles/${id}`);
  },
};
