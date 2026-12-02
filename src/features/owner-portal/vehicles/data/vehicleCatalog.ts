import type {
  ConnectorType,
  OwnershipType,
  VehicleType,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

export const EV_MANUFACTURERS = [
  'Tata',
  'Mahindra',
  'MG',
  'Hyundai',
  'Kia',
  'BYD',
  'Tesla',
  'BMW',
  'Mercedes-Benz',
  'Other',
] as const;

export type EvManufacturer = (typeof EV_MANUFACTURERS)[number];

export const MANUFACTURER_MODELS: Record<EvManufacturer, readonly string[]> = {
  Tata: ['Nexon.ev', 'Punch.ev', 'Tiago.ev', 'Tigor.ev', 'Curvv.ev', 'Other'],
  Mahindra: ['XUV400', 'BE 6', 'XEV 9e', 'Treo', 'Other'],
  MG: ['ZS EV', 'Windsor EV', 'Comet EV', 'Other'],
  Hyundai: ['Creta Electric', 'IONIQ 5', 'Kona Electric', 'Other'],
  Kia: ['EV6', 'EV9', 'Other'],
  BYD: ['Atto 3', 'Seal', 'eMAX 7', 'Other'],
  Tesla: ['Model 3', 'Model Y', 'Other'],
  BMW: ['iX1', 'i4', 'iX', 'Other'],
  'Mercedes-Benz': ['EQA', 'EQB', 'EQE', 'EQS', 'Other'],
  Other: ['Other'],
};

export const VEHICLE_TYPES: readonly VehicleType[] = [
  'Electric Car',
  'Electric SUV',
  'Electric Two-Wheeler',
  'Electric Three-Wheeler',
  'Other',
];

export const CONNECTOR_TYPES: readonly {
  value: ConnectorType;
  note: string;
}[] = [
  { value: 'CCS2', note: 'Combined Charging System (AC/DC)' },
  { value: 'Type 2', note: 'AC Mennekes connector' },
  { value: 'CHAdeMO', note: 'Legacy DC fast charging standard' },
  { value: 'GB/T', note: 'GB/T DC fast charging connector' },
  { value: 'Bharat AC001', note: 'Low-power AC public charging' },
  { value: 'Bharat DC001', note: 'Low-voltage DC charging standard' },
  { value: 'Other', note: 'Custom or adapter-based connector' },
];

export const OWNERSHIP_TYPES: readonly OwnershipType[] = [
  'Self-owned',
  'Family-owned',
  'Company-owned',
  'Leased',
];

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
] as const;

export const ALLOWED_DOCUMENT_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'] as const;
export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOCUMENT_COUNT = 3;

