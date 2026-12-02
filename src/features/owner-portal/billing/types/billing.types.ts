export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface TransactionRecord {
  id: string;
  receiptNumber: string;
  userId: string;
  sessionId: string;
  stationId: string;
  stationName: string;
  energyConsumedKwh: number;
  ratePerKwh: number;
  energyChargeInr: number;
  sessionFeeInr: number;
  totalAmountInr: number;
  status: TransactionStatus;
  isSimulated: boolean;
  note: string;
  createdAt: string;
}

export interface ReceiptRecord extends TransactionRecord {
  vehicleLabel: string;
  chargerName: string;
  sessionStartedAt: string | null;
  sessionEndedAt: string | null;
}

export interface BillingSummary {
  totalEnergyKwh: number;
  totalSpendInr: number;
  transactionCount: number;
  completedCount: number;
  averageCostPerSessionInr: number | null;
  isSimulated: boolean;
}

