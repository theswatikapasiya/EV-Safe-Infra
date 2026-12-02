export const queryKeys = {
  health: ['health'] as const,
  ownerDashboard: (period: string) => ['owner-dashboard', period] as const,
  vehicles: {
    all: ['vehicles'] as const,
    detail: (vehicleId: string) => ['vehicles', vehicleId] as const,
  },
  stations: {
    all: ['stations'] as const,
    detail: (stationId: string) => ['stations', stationId] as const,
  },
  sessions: {
    all: ['sessions'] as const,
    active: ['sessions', 'active'] as const,
    detail: (sessionId: string) => ['sessions', sessionId] as const,
  },
  queue: {
    all: ['queue'] as const,
    station: (stationId: string) => ['queue', 'station', stationId] as const,
  },
  billing: {
    summary: ['billing', 'summary'] as const,
    transactions: ['billing', 'transactions'] as const,
    receipts: ['billing', 'receipts'] as const,
  },
  operator: {
    overview: ['operator', 'overview'] as const,
    stations: (filters?: Record<string, string | undefined>) =>
      ['operator', 'stations', filters ?? {}] as const,
    stationDetail: (stationId: string) =>
      ['operator', 'stations', stationId] as const,
    chargers: (filters?: Record<string, string | undefined>) =>
      ['operator', 'chargers', filters ?? {}] as const,
    sessions: (filters?: Record<string, string | undefined>) =>
      ['operator', 'sessions', filters ?? {}] as const,
    sessionDetail: (sessionId: string) =>
      ['operator', 'sessions', sessionId] as const,
    queue: (stationId?: string) =>
      ['operator', 'queue', stationId ?? 'all'] as const,
    maintenance: ['operator', 'maintenance'] as const,
    activity: (stationId?: string) =>
      ['operator', 'activity', stationId ?? 'all'] as const,
  },
  admin: {
    overview: ['admin', 'overview'] as const,
    users: (filters?: Record<string, string | undefined>) =>
      ['admin', 'users', filters ?? {}] as const,
    stations: ['admin', 'stations'] as const,
    chargers: (filters?: Record<string, string | undefined>) =>
      ['admin', 'chargers', filters ?? {}] as const,
    sessions: (filters?: Record<string, string | undefined>) =>
      ['admin', 'sessions', filters ?? {}] as const,
    auditLogs: (filters?: Record<string, string | undefined>) =>
      ['admin', 'audit-logs', filters ?? {}] as const,
    systemHealth: ['admin', 'system-health'] as const,
    securityOverview: ['admin', 'security', 'overview'] as const,
    attackLabStatus: ['admin', 'security', 'attack-lab', 'status'] as const,
    attackLabCategories: [
      'admin',
      'security',
      'attack-lab',
      'categories',
    ] as const,
  },
} as const;
