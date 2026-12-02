import type {
  ChargingSession,
  DashboardMetrics,
  DashboardPeriod,
  EnergyUsagePoint,
  SpendingSummaryData,
} from '@/features/owner-portal/dashboard/types/dashboard.types';

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

export function filterSessionsByPeriod(
  sessions: readonly ChargingSession[],
  period: DashboardPeriod,
): ChargingSession[] {
  if (period === 'this_month') {
    return sessions.filter((s) => s.monthBucket === 'current');
  }
  if (period === 'last_month') {
    return sessions.filter((s) => s.monthBucket === 'previous_1');
  }
  return [...sessions];
}

export function getPreviousPeriodSessions(
  sessions: readonly ChargingSession[],
  period: DashboardPeriod,
): ChargingSession[] {
  if (period === 'this_month') {
    return sessions.filter((s) => s.monthBucket === 'previous_1');
  }
  if (period === 'last_month') {
    return sessions.filter((s) => s.monthBucket === 'previous_2');
  }
  // No prior 3-month dataset is stored in the 3-month demo fixture.
  return [];
}

export function calculateDashboardMetrics(
  sessions: readonly ChargingSession[],
): DashboardMetrics {
  const totalEnergyKwh = roundToTwo(
    sessions.reduce((sum, session) => sum + session.energyKwh, 0),
  );
  const totalSpendInr = roundToTwo(
    sessions.reduce((sum, session) => sum + session.amountInr, 0),
  );

  return {
    totalEnergyKwh,
    totalSpendInr,
    sessionCount: sessions.length,
  };
}

export function calculateSpendingSummary(
  currentSessions: readonly ChargingSession[],
  previousSessions: readonly ChargingSession[],
): SpendingSummaryData {
  const totalInr = roundToTwo(
    currentSessions.reduce((sum, session) => sum + session.amountInr, 0),
  );

  const completedSessions = currentSessions.filter(
    (session) => session.status === 'Completed',
  );
  const completedSpendInr = completedSessions.reduce(
    (sum, session) => sum + session.amountInr,
    0,
  );

  const averagePerSessionInr =
    completedSessions.length > 0
      ? roundToTwo(completedSpendInr / completedSessions.length)
      : null;

  if (previousSessions.length === 0) {
    return {
      totalInr,
      previousTotalInr: null,
      percentageChange: null,
      averagePerSessionInr,
      completedSessionCount: completedSessions.length,
    };
  }

  const previousTotalInr = roundToTwo(
    previousSessions.reduce((sum, session) => sum + session.amountInr, 0),
  );

  const percentageChange =
    previousTotalInr > 0
      ? Math.round(((totalInr - previousTotalInr) / previousTotalInr) * 1000) /
        10
      : null;

  return {
    totalInr,
    previousTotalInr,
    percentageChange,
    averagePerSessionInr,
    completedSessionCount: completedSessions.length,
  };
}

export function buildEnergyUsageSeries(
  sessions: readonly ChargingSession[],
  period: DashboardPeriod,
): EnergyUsagePoint[] {
  if (sessions.length === 0) {
    return [];
  }

  const buckets = new Map<string, { energyKwh: number; sessions: number }>();
  const sorted = [...sessions].sort((a, b) =>
    a.dateIso.localeCompare(b.dateIso),
  );

  for (const session of sorted) {
    const key =
      period === 'last_3_months' ? session.monthLabel : session.weekLabel;
    const existing = buckets.get(key) ?? { energyKwh: 0, sessions: 0 };
    buckets.set(key, {
      energyKwh: roundToTwo(existing.energyKwh + session.energyKwh),
      sessions: existing.sessions + 1,
    });
  }

  return Array.from(buckets.entries()).map(([label, values]) => ({
    label,
    energyKwh: values.energyKwh,
    sessions: values.sessions,
  }));
}

export function getRecentSessions(
  sessions: readonly ChargingSession[],
  limit = 5,
): ChargingSession[] {
  return [...sessions]
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso))
    .slice(0, limit);
}

