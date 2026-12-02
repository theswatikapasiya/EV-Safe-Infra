import type {
  ActiveChargingSession,
  ActivityItem,
  ChargingSession,
  ChargingSessionStatus,
  DashboardPeriod,
  MonthBucket,
  OwnerDashboardData,
} from '@/features/owner-portal/dashboard/types/dashboard.types';
import {
  buildEnergyUsageSeries,
  calculateDashboardMetrics,
  calculateSpendingSummary,
  filterSessionsByPeriod,
  getPreviousPeriodSessions,
  getRecentSessions,
} from '@/features/owner-portal/dashboard/utils/dashboardCalculations';
import { billingService } from '@/features/owner-portal/billing/services/billing.service';
import type { ReceiptRecord } from '@/features/owner-portal/billing/types/billing.types';
import { sessionService } from '@/features/owner-portal/sessions/services/session.service';
import type { ChargingSessionRecord } from '@/features/owner-portal/sessions/types/session.types';
import { vehicleService } from '@/features/owner-portal/vehicles/services/vehicle.service';
import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';

function selectPrimaryVehicle(vehicles: readonly Vehicle[]): Vehicle | null {
  if (vehicles.length === 0) {
    return null;
  }
  return (
    vehicles.find((vehicle) => vehicle.verificationStatus === 'verified') ??
    vehicles[0]
  );
}

function getMonthBucket(date: Date, now: Date): MonthBucket | null {
  const diffMonths =
    (now.getFullYear() - date.getFullYear()) * 12 +
    (now.getMonth() - date.getMonth());
  if (diffMonths === 0) return 'current';
  if (diffMonths === 1) return 'previous_1';
  if (diffMonths === 2) return 'previous_2';
  return null;
}

function mapSessionStatus(status: ChargingSessionRecord['status']): ChargingSessionStatus {
  switch (status) {
    case 'COMPLETED':
      return 'Completed';
    case 'CANCELLED':
      return 'Cancelled';
    case 'FAILED':
      return 'Failed';
    default:
      return 'In Progress';
  }
}

function mapActiveStatus(
  status: ChargingSessionRecord['status'],
): ActiveChargingSession['status'] {
  switch (status) {
    case 'ACTIVE':
      return 'Active';
    case 'PAUSED':
      return 'Paused';
    case 'AUTHORIZED':
      return 'Authorized';
    default:
      return 'In Progress';
  }
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function mapSessionToDashboard(
  record: ChargingSessionRecord,
  now: Date,
): ChargingSession | null {
  const referenceIso = record.startTime ?? record.createdAt;
  const date = new Date(referenceIso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const bucket = getMonthBucket(date, now);
  if (!bucket) {
    return null;
  }

  const weekNumber = Math.min(5, Math.floor((date.getDate() - 1) / 7) + 1);
  const monthLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: '2-digit',
  }).format(date);

  return {
    id: record.id,
    dateIso: referenceIso,
    dateLabel: formatShortDate(referenceIso),
    weekLabel: `Week ${weekNumber}`,
    monthLabel,
    monthBucket: bucket,
    stationName: record.stationName,
    vehicleLabel: record.vehicleLabel,
    energyKwh: record.energyConsumedKwh,
    amountInr: record.finalCostInr ?? record.estimatedCostInr,
    status: mapSessionStatus(record.status),
  };
}

function buildActivities(
  vehicles: readonly Vehicle[],
  sessions: readonly ChargingSessionRecord[],
  receipts: readonly ReceiptRecord[],
): ActivityItem[] {
  const entries: Array<{ sortIso: string; item: ActivityItem }> = [];

  for (const vehicle of vehicles) {
    const label = `${vehicle.manufacturer} ${vehicle.model} (${vehicle.registrationNumber})`;
    if (vehicle.verificationStatus === 'verified') {
      entries.push({
        sortIso: vehicle.updatedAtIso,
        item: {
          id: `veh-verified-${vehicle.id}`,
          type: 'vehicle_verified',
          title: 'Vehicle Verified',
          detail: `${label} is eligible for charging sessions.`,
          timestampLabel: formatShortDate(vehicle.updatedAtIso),
        },
      });
    } else {
      const regIso = vehicle.registrationDateIso ?? vehicle.updatedAtIso;
      entries.push({
        sortIso: regIso,
        item: {
          id: `veh-reg-${vehicle.id}`,
          type: 'vehicle_registration',
          title: 'Vehicle Registered',
          detail: `${label} · status: ${vehicle.verificationStatus.replace('_', ' ')}`,
          timestampLabel: formatShortDate(regIso),
        },
      });
    }
  }

  for (const session of sessions) {
    if (session.status === 'COMPLETED') {
      const doneIso = session.endTime ?? session.updatedAt;
      entries.push({
        sortIso: doneIso,
        item: {
          id: `sess-${session.id}`,
          type: 'session_completed',
          title: 'Charging Session Completed',
          detail: `${session.energyConsumedKwh.toFixed(2)} kWh at ${session.stationName}`,
          timestampLabel: formatShortDate(doneIso),
        },
      });
    }
  }

  for (const receipt of receipts) {
    entries.push({
      sortIso: receipt.createdAt,
      item: {
        id: `rcpt-${receipt.id}`,
        type: 'receipt_generated',
        title: `Receipt ${receipt.receiptNumber}`,
        detail: `${receipt.stationName} · INR ${receipt.totalAmountInr.toFixed(2)}`,
        timestampLabel: formatShortDate(receipt.createdAt),
      },
    });
  }

  return entries
    .sort((a, b) => b.sortIso.localeCompare(a.sortIso))
    .slice(0, 6)
    .map((entry) => entry.item);
}

export const dashboardService = {
  async getOverview(period: DashboardPeriod): Promise<OwnerDashboardData> {
    const [vehicles, sessions, activeRecord, receipts] = await Promise.all([
      vehicleService.getVehicles(),
      sessionService.getSessions(),
      sessionService.getActiveSession(),
      billingService.getReceipts(),
    ]);

    const now = new Date();
    const primaryVehicle = selectPrimaryVehicle(vehicles);

    const mappedSessions = sessions
      .map((record) => mapSessionToDashboard(record, now))
      .filter((item): item is ChargingSession => item !== null);

    const periodSessions = filterSessionsByPeriod(mappedSessions, period);
    const previousSessions = getPreviousPeriodSessions(mappedSessions, period);

    const activeSession: ActiveChargingSession | null = activeRecord
      ? {
          id: activeRecord.id,
          stationName: activeRecord.stationName,
          chargerIdentifier: activeRecord.chargerName,
          status: mapActiveStatus(activeRecord.status),
          energyDeliveredKwh: activeRecord.energyConsumedKwh,
          durationMinutes: Math.round(activeRecord.accumulatedActiveSeconds / 60),
          estimatedCostInr: activeRecord.estimatedCostInr,
          isSimulated: activeRecord.isSimulated,
        }
      : null;

    return {
      period,
      vehicle: primaryVehicle,
      activeSession,
      metrics: calculateDashboardMetrics(periodSessions),
      spendingSummary: calculateSpendingSummary(
        periodSessions,
        previousSessions,
      ),
      energyUsage: buildEnergyUsageSeries(periodSessions, period),
      recentSessions: getRecentSessions(periodSessions, 5),
      activities: buildActivities(vehicles, sessions, receipts),
    };
  },
};
