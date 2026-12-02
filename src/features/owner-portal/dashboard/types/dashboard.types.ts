import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';

export type DashboardPeriod = 'this_month' | 'last_month' | 'last_3_months';

export interface ActiveChargingSession {
  id: string;
  stationName: string;
  chargerIdentifier: string;
  status: 'Active' | 'Paused' | 'Authorized' | 'In Progress';
  energyDeliveredKwh: number;
  durationMinutes: number;
  estimatedCostInr: number;
  isSimulated: boolean;
}

export type ChargingSessionStatus =
  | 'Completed'
  | 'In Progress'
  | 'Cancelled'
  | 'Failed';

export type MonthBucket = 'current' | 'previous_1' | 'previous_2';

export interface ChargingSession {
  id: string;
  dateIso: string;
  dateLabel: string;
  weekLabel: string;
  monthLabel: string;
  monthBucket: MonthBucket;
  stationName: string;
  vehicleLabel: string;
  energyKwh: number;
  amountInr: number;
  status: ChargingSessionStatus;
}

export interface EnergyUsagePoint {
  label: string;
  energyKwh: number;
  sessions: number;
}

export interface DashboardMetrics {
  totalEnergyKwh: number;
  totalSpendInr: number;
  sessionCount: number;
}

export interface SpendingSummaryData {
  totalInr: number;
  previousTotalInr: number | null;
  percentageChange: number | null;
  averagePerSessionInr: number | null;
  completedSessionCount: number;
}

export type ActivityEventType =
  | 'vehicle_registration'
  | 'vehicle_verified'
  | 'session_completed'
  | 'receipt_generated';

export interface ActivityItem {
  id: string;
  type: ActivityEventType;
  title: string;
  detail: string;
  timestampLabel: string;
}

export interface OwnerDashboardData {
  period: DashboardPeriod;
  vehicle: Vehicle | null;
  activeSession: ActiveChargingSession | null;
  metrics: DashboardMetrics;
  spendingSummary: SpendingSummaryData;
  energyUsage: EnergyUsagePoint[];
  recentSessions: ChargingSession[];
  activities: ActivityItem[];
}
