/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { LandlordPaymentRowDtoKind } from './landlordPaymentRowDtoKind';
import type { LandlordPaymentRowDtoTenant } from './landlordPaymentRowDtoTenant';
import type { LandlordPaymentRowDtoStatus } from './landlordPaymentRowDtoStatus';
import type { LandlordPaymentRowDtoPlan } from './landlordPaymentRowDtoPlan';
import type { LandlordPaymentRowDtoPayoutStatus } from './landlordPaymentRowDtoPayoutStatus';
import type { LandlordPaymentRowDtoLateResolution } from './landlordPaymentRowDtoLateResolution';
import type { LandlordPaymentRowDtoDispute } from './landlordPaymentRowDtoDispute';

export interface LandlordPaymentRowDto {
  payment: string;
  /** Bank-transfer reference the tenant is asked to use. */
  reference: string;
  kind: LandlordPaymentRowDtoKind;
  /**
   * Null for a holding deposit.
   * @nullable
   */
  tenancy: string | null;
  /** @nullable */
  property: string | null;
  /**
   * Listing id, to group rows by property (two listings can share a title).
   * @nullable
   */
  listing: string | null;
  tenant: LandlordPaymentRowDtoTenant;
  amount: number;
  status: LandlordPaymentRowDtoStatus;
  dueDate: string;
  /** @nullable */
  paidAt: string | null;
  /**
   * How often this tenant pays. Null for a holding deposit.
   * @nullable
   */
  plan: LandlordPaymentRowDtoPlan;
  /** Paid automatically with a saved card. */
  autopay: boolean;
  /**
   * @minimum 0
   * @maximum 14
   */
  remindDaysBefore: number;
  /** Reminders Seek has sent this tenant for this payment. */
  remindersSent: number;
  /** A paid holding deposit the landlord must refund within 7 days (Tenant Fees Act). */
  refundDue: boolean;
  /**
   * When the payment was refunded to the tenant (it stays PAID). Null if never refunded.
   * @nullable
   */
  refundedAt: string | null;
  /** Pence refunded to the tenant so far; below amount means a partial refund. 0 if never refunded. */
  refundedAmount: number;
  /** Seek's fee on this payment, pence, after any refund. 0 today (Seek takes no fee); older paid rows keep the fee charged then. 0 when cancelled. */
  fee: number;
  /** What the landlord receives for this payment, pence, after any refund. 0 when cancelled. */
  payout: number;
  /** The tenant's paid holding deposit counted toward this rent, pence (0 if none). `amount` is already reduced by it. */
  holdingDepositCredit: number;
  /**
   * Estimated payout date for this payment: two working days after it is paid or due. Null once it is late or failed, while it is held, or while payouts are on hold or paused.
   * @nullable
   */
  nextPayout: string | null;
  /**
   * Legacy only (no new card payment is ever held). HELD: an old payment Seek collected before the landlord could take card payments. TRANSFERRED: released since.
   * @nullable
   */
  payoutStatus: LandlordPaymentRowDtoPayoutStatus;
  /**
   * When the landlord pressed "Rent late".
   * @nullable
   */
  lateFlaggedAt: string | null;
  /** @nullable */
  lateResolvedAt: string | null;
  /** @nullable */
  lateResolution: LandlordPaymentRowDtoLateResolution;
  /**
   * When Seek escalated it to the tenant and support (7 days flagged).
   * @nullable
   */
  lateEscalatedAt: string | null;
  /**
   * The tenant's "I've paid" claim. Open proofKey with GET /upload/access?key=…
   * @nullable
   */
  dispute: LandlordPaymentRowDtoDispute;
}
