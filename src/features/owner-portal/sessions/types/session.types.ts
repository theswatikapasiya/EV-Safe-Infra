export type SessionStatus =
  | 'REQUESTED'
  | 'QUEUED'
  | 'AUTHORIZED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'FAILED';

export interface ChargingSessionRecord {
  id: string;
  userId: string;
  vehicleId: string;
  vehicleLabel: string;
  stationId: string;
  stationName: string;
  chargerId: string;
  chargerName: string;
  connectorType: string;
  chargerPowerKw: number;
  effectivePowerKw: number;
  status: SessionStatus;
  startTime: string | null;
  endTime: string | null;
  accumulatedActiveSeconds: number;
  energyConsumedKwh: number;
  ratePerKwh: number;
  estimatedCostInr: number;
  finalCostInr: number | null;
  isSimulated: boolean;
  createdAt: string;
  updatedAt: string;
}

export type QueueStatus =
  | 'WAITING'
  | 'CALLED'
  | 'CANCELLED'
  | 'SERVED'
  | 'EXPIRED';

export interface QueueEntryRecord {
  id: string;
  userId: string;
  vehicleId: string;
  vehicleLabel: string;
  stationId: string;
  stationName: string;
  preferredChargerType: 'AC' | 'DC' | null;
  status: QueueStatus;
  position: number;
  joinedAt: string;
  calledAt: string | null;
  expiresAt: string | null;
}

