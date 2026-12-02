import { z } from 'zod';

import {
  ALLOWED_DOCUMENT_EXTENSIONS,
  ALLOWED_DOCUMENT_MIME_TYPES,
  CONNECTOR_TYPES,
  EV_MANUFACTURERS,
  MAX_DOCUMENT_COUNT,
  MAX_DOCUMENT_SIZE_BYTES,
  OWNERSHIP_TYPES,
  VEHICLE_TYPES,
} from '@/features/owner-portal/vehicles/data/vehicleCatalog';
import type {
  ConnectorType,
  OwnershipType,
  VehicleType,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

const CURRENT_YEAR = new Date().getFullYear();
export const MIN_VEHICLE_YEAR = 2010;
export const MAX_VEHICLE_YEAR = CURRENT_YEAR + 1;

/**
 * Validates standard Indian license plate formats (state-code series and BH-series).
 * This checks structural formatting only — never government RTO/VAHAN records.
 */
const INDIAN_REGISTRATION_REGEX =
  /^(?:\d{2}[\s-]?BH[\s-]?\d{4}[\s-]?[A-Z]{1,2}|[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,4}[\s-]?\d{1,4})$/i;

const connectorValues = CONNECTOR_TYPES.map((item) => item.value) as [
  ConnectorType,
  ...ConnectorType[],
];
const vehicleTypeValues = [...VEHICLE_TYPES] as [VehicleType, ...VehicleType[]];
const ownershipTypeValues = [...OWNERSHIP_TYPES] as [
  OwnershipType,
  ...OwnershipType[],
];

export const step1VehicleInfoSchema = z
  .object({
    manufacturer: z
      .string()
      .trim()
      .min(1, 'Please select a vehicle manufacturer.'),
    model: z.string().trim().min(1, 'Please select or enter a vehicle model.'),
    customModel: z.string().trim().max(80, 'Model name must be 80 characters or fewer.'),
    registrationNumber: z
      .string()
      .trim()
      .min(1, 'Registration number is required.')
      .regex(
        INDIAN_REGISTRATION_REGEX,
        'Enter a valid Indian registration format (e.g., MH 12 AB 1234 or 24 BH 1234 AA).',
      ),
    vehicleType: z.enum(vehicleTypeValues, {
      message: 'Please select a vehicle type.',
    }),
    yearOfManufacture: z
      .number({
        message: 'Year of manufacture must be a valid four-digit year.',
      })
      .int('Year of manufacture must be a whole year.')
      .min(
        MIN_VEHICLE_YEAR,
        `Year of manufacture must be ${MIN_VEHICLE_YEAR} or later.`,
      )
      .max(
        MAX_VEHICLE_YEAR,
        `Year of manufacture cannot exceed ${MAX_VEHICLE_YEAR}.`,
      ),
  })
  .superRefine((data, ctx) => {
    const needsCustomModel =
      data.manufacturer === 'Other' || data.model === 'Other';
    if (needsCustomModel && data.customModel.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customModel'],
        message: 'Please specify the vehicle model name (at least 2 characters).',
      });
    }
  });

export type Step1VehicleInfoValues = z.infer<typeof step1VehicleInfoSchema>;

export const step2TechnicalSpecsSchema = z.object({
  batteryCapacityKwh: z
    .number({
      message: 'Battery capacity is required in kWh.',
    })
    .positive('Battery capacity must be greater than 0 kWh.')
    .min(1, 'Battery capacity must be at least 1 kWh.')
    .max(300, 'Battery capacity cannot exceed 300 kWh.'),
  connectorType: z.enum(connectorValues, {
    message: 'Please select a connector type.',
  }),
  maxChargingPowerKw: z
    .number({
      message: 'Maximum charging power is required in kW.',
    })
    .positive('Maximum charging power must be greater than 0 kW.')
    .min(1, 'Maximum charging power must be at least 1 kW.')
    .max(500, 'Maximum charging power cannot exceed 500 kW.'),
  batteryHealthPercent: z
    .number({
      message: 'Battery health must be a numeric percentage.',
    })
    .min(1, 'Battery health must be at least 1%.')
    .max(100, 'Battery health cannot exceed 100%.')
    .optional(),
  additionalDetails: z
    .string()
    .trim()
    .max(300, 'Additional details must be 300 characters or fewer.')
    .optional(),
});

export type Step2TechnicalSpecsValues = z.infer<typeof step2TechnicalSpecsSchema>;

export const step3OwnershipSchema = z.object({
  ownerName: z
    .string()
    .trim()
    .min(1, 'Owner name is required.')
    .min(2, 'Owner name must be at least 2 characters.')
    .max(100, 'Owner name must be 100 characters or fewer.'),
  ownershipType: z.enum(ownershipTypeValues, {
    message: 'Please select an ownership type.',
  }),
});

export type Step3OwnershipValues = z.infer<typeof step3OwnershipSchema>;

export const step4ReviewSchema = z.object({
  confirmAccuracy: z.boolean().refine((checked) => checked === true, {
    message:
      'Please confirm that the information provided is accurate before submitting.',
  }),
});

export type Step4ReviewValues = z.infer<typeof step4ReviewSchema>;

export const editVehicleSchema = z.object({
  manufacturer: z.string().trim().min(1, 'Manufacturer is required.'),
  model: z
    .string()
    .trim()
    .min(2, 'Model name must be at least 2 characters.')
    .max(80, 'Model name must be 80 characters or fewer.'),
  registrationNumber: z
    .string()
    .trim()
    .min(1, 'Registration number is required.')
    .regex(
      INDIAN_REGISTRATION_REGEX,
      'Enter a valid Indian registration format (e.g., MH 12 AB 1234).',
    ),
  vehicleType: z.enum(vehicleTypeValues, {
    message: 'Please select a vehicle type.',
  }),
  yearOfManufacture: z
    .number({ message: 'Year of manufacture is required.' })
    .int('Year of manufacture must be a whole year.')
    .min(MIN_VEHICLE_YEAR, `Year must be ${MIN_VEHICLE_YEAR} or later.`)
    .max(MAX_VEHICLE_YEAR, `Year cannot exceed ${MAX_VEHICLE_YEAR}.`),
  batteryCapacityKwh: z
    .number({ message: 'Battery capacity is required.' })
    .min(1, 'Battery capacity must be at least 1 kWh.')
    .max(300, 'Battery capacity cannot exceed 300 kWh.'),
  connectorType: z.enum(connectorValues, {
    message: 'Please select a connector type.',
  }),
  maxChargingPowerKw: z
    .number({ message: 'Maximum charging power is required.' })
    .min(1, 'Maximum charging power must be at least 1 kW.')
    .max(500, 'Maximum charging power cannot exceed 500 kW.'),
  batteryHealthPercent: z
    .number({ message: 'Battery health must be a valid percentage.' })
    .min(1, 'Battery health must be at least 1%.')
    .max(100, 'Battery health cannot exceed 100%.')
    .optional(),
  additionalDetails: z
    .string()
    .trim()
    .max(300, 'Additional details must be 300 characters or fewer.')
    .optional(),
  ownerName: z
    .string()
    .trim()
    .min(2, 'Owner name must be at least 2 characters.')
    .max(100, 'Owner name must be 100 characters or fewer.'),
  ownershipType: z.enum(ownershipTypeValues, {
    message: 'Please select an ownership type.',
  }),
});

export type EditVehicleFormValues = z.infer<typeof editVehicleSchema>;

export function validateDocumentSelection(
  file: Pick<File, 'name' | 'size' | 'type'>,
  currentCount: number,
): string | null {
  if (currentCount >= MAX_DOCUMENT_COUNT) {
    return `You can attach up to ${MAX_DOCUMENT_COUNT} documents per registration.`;
  }

  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_DOCUMENT_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );
  const hasAllowedMime = (
    ALLOWED_DOCUMENT_MIME_TYPES as readonly string[]
  ).includes(file.type);

  if (!hasAllowedExtension && !hasAllowedMime) {
    return `"${file.name}" is not supported. Allowed types: PDF, JPG, JPEG, PNG.`;
  }

  if (file.size <= 0) {
    return `"${file.name}" appears to be empty.`;
  }

  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB per-file limit.`;
  }

  return null;
}

export function isKnownManufacturer(value: string): boolean {
  return (EV_MANUFACTURERS as readonly string[]).includes(value);
}

