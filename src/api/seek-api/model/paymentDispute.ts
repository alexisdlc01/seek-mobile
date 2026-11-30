/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { PaymentDisputeProofKey } from './paymentDisputeProofKey';
import type { PaymentDisputeStatus } from './paymentDisputeStatus';

export interface PaymentDispute {
  /** @maxLength 1000 */
  note: string;
  /**
   * Private S3 key of the proof of transfer. Open it with GET /upload/access?key=…
   * @nullable
   */
  proofKey?: PaymentDisputeProofKey;
  createdAt: string;
  /** Student who raised it. */
  by: string;
  status: PaymentDisputeStatus;
  /** @nullable */
  resolvedAt?: string | null;
  /**
   * Landlord or Seek staff who closed it.
   * @nullable
   */
  resolvedBy?: string | null;
}
