/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export interface PayoutBankDto {
  /** @nullable */
  last4: string | null;
  /** @nullable */
  bankName: string | null;
  /** Stripe has verified the account. */
  verified: boolean;
  /**
   * Stripe's bank account status: new, validated, verified, verification_failed or errored (payouts to it fail). Missing on a bank saved before this field existed.
   * @nullable
   */
  status?: string | null;
}
