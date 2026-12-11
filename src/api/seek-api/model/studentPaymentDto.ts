/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { StudentPaymentDtoKind } from './studentPaymentDtoKind';
import type { StudentPaymentDtoStatus } from './studentPaymentDtoStatus';
import type { StudentPaymentDtoProvider } from './studentPaymentDtoProvider';
import type { StudentPaymentDtoProviderRef } from './studentPaymentDtoProviderRef';
import type { StudentPaymentDtoPayoutStatus } from './studentPaymentDtoPayoutStatus';
import type { StudentPaymentDtoTransferRef } from './studentPaymentDtoTransferRef';
import type { StudentPaymentDtoRefundRef } from './studentPaymentDtoRefundRef';
import type { StudentPaymentDtoLateResolution } from './studentPaymentDtoLateResolution';
import type { StudentPaymentDtoDispute } from './studentPaymentDtoDispute';

export interface StudentPaymentDto {
  _id: string;
  kind: StudentPaymentDtoKind;
  /**
   * Null for a holding deposit (no tenancy yet).
   * @nullable
   */
  tenancy: string | null;
  /** The application a holding deposit secures. */
  application?: string;
  tenant: string;
  landlord: string;
  /** What the tenant pays, in pence. */
  amount: number;
  /** Paid holding deposit counted toward this rent (Tenant Fees Act), pence. `amount` is already reduced by it. */
  holdingDepositCredit?: number;
  /** Months of rent this payment covers. */
  coversMonths: number;
  status: StudentPaymentDtoStatus;
  dueDate: string;
  /** @nullable */
  paidAt: string | null;
  /** @nullable */
  provider: StudentPaymentDtoProvider;
  /** @nullable */
  providerRef?: StudentPaymentDtoProviderRef;
  /**
   * Legacy only, never written for new charges. HELD: an old card payment Seek collected before the landlord could take card payments. TRANSFERRED: Seek has since sent it to the landlord. Null: it went straight to the landlord.
   * @nullable
   */
  payoutStatus?: StudentPaymentDtoPayoutStatus;
  /**
   * Stripe transfer that released a held payment.
   * @nullable
   */
  transferRef?: StudentPaymentDtoTransferRef;
  /** Reminders Seek has sent the tenant for this payment. */
  remindersSent: number;
  /** @nullable */
  lastReminderAt: string | null;
  /** A paid holding deposit the landlord must refund within 7 days (Tenant Fees Act), e.g. after declining the household. */
  refundDue: boolean;
  /** Amount due back to the payer, in pence. */
  refundAmount: number;
  /** Amount actually refunded, in pence. */
  refundedAmount: number;
  /** @nullable */
  refundedAt: string | null;
  /** The Stripe refund failed; the deposit is still owed back. */
  refundFailed?: boolean;
  /**
   * Stripe refund id, or the simulated refund reference.
   * @nullable
   */
  refundRef?: StudentPaymentDtoRefundRef;
  /**
   * When the landlord flagged this rent as late. Seek then reminds the tenant daily (14 days at most) until resolved.
   * @nullable
   */
  lateFlaggedAt?: string | null;
  /** @nullable */
  lateResolvedAt?: string | null;
  /**
   * RECEIVED: paid by bank transfer. DISMISSED: the landlord stopped the reminders.
   * @nullable
   */
  lateResolution?: StudentPaymentDtoLateResolution;
  /**
   * When Seek escalated it (7 days flagged and unresolved).
   * @nullable
   */
  lateEscalatedAt?: string | null;
  /** @nullable */
  dispute?: StudentPaymentDtoDispute;
  /** Reference to put on a bank transfer for this payment. */
  reference: string;
}
