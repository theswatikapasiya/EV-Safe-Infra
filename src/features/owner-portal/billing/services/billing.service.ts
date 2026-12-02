import { httpClient } from '@/services/http';
import type {
  BillingSummary,
  ReceiptRecord,
  TransactionRecord,
  TransactionStatus,
} from '@/features/owner-portal/billing/types/billing.types';

interface BackendTransactionDto {
  id: string;
  receipt_number: string;
  user_id: string;
  session_id: string;
  station_id: string;
  station_name: string;
  energy_consumed_kwh: string | number;
  rate_per_kwh: string | number;
  energy_charge_inr: string | number;
  session_fee_inr: string | number;
  total_amount_inr: string | number;
  status: TransactionStatus;
  is_simulated: boolean;
  note: string;
  created_at: string;
}

interface BackendReceiptDto extends BackendTransactionDto {
  vehicle_label: string;
  charger_name: string;
  session_started_at: string | null;
  session_ended_at: string | null;
}

interface BackendBillingSummaryDto {
  total_energy_kwh: string | number;
  total_spend_inr: string | number;
  transaction_count: number;
  completed_count: number;
  average_cost_per_session_inr: string | number | null;
  is_simulated: boolean;
}

function mapTransaction(dto: BackendTransactionDto): TransactionRecord {
  return {
    id: dto.id,
    receiptNumber: dto.receipt_number,
    userId: dto.user_id,
    sessionId: dto.session_id,
    stationId: dto.station_id,
    stationName: dto.station_name,
    energyConsumedKwh: Number(dto.energy_consumed_kwh),
    ratePerKwh: Number(dto.rate_per_kwh),
    energyChargeInr: Number(dto.energy_charge_inr),
    sessionFeeInr: Number(dto.session_fee_inr),
    totalAmountInr: Number(dto.total_amount_inr),
    status: dto.status,
    isSimulated: dto.is_simulated,
    note: dto.note,
    createdAt: dto.created_at,
  };
}

function mapReceipt(dto: BackendReceiptDto): ReceiptRecord {
  return {
    ...mapTransaction(dto),
    vehicleLabel: dto.vehicle_label,
    chargerName: dto.charger_name,
    sessionStartedAt: dto.session_started_at,
    sessionEndedAt: dto.session_ended_at,
  };
}

export const billingService = {
  async getSummary(): Promise<BillingSummary> {
    const dto = await httpClient.get<BackendBillingSummaryDto>('/billing/summary');
    return {
      totalEnergyKwh: Number(dto.total_energy_kwh),
      totalSpendInr: Number(dto.total_spend_inr),
      transactionCount: dto.transaction_count,
      completedCount: dto.completed_count,
      averageCostPerSessionInr:
        dto.average_cost_per_session_inr !== null
          ? Number(dto.average_cost_per_session_inr)
          : null,
      isSimulated: dto.is_simulated,
    };
  },

  async getTransactions(): Promise<TransactionRecord[]> {
    const rows = await httpClient.get<BackendTransactionDto[]>(
      '/billing/transactions',
    );
    return rows.map(mapTransaction);
  },

  async getReceipts(): Promise<ReceiptRecord[]> {
    const rows = await httpClient.get<BackendReceiptDto[]>('/billing/receipts');
    return rows.map(mapReceipt);
  },
};

