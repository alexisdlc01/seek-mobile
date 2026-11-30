/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export interface DisputePaymentDto {
  /**
   * What the tenant says, e.g. when and how they paid.
   * @maxLength 1000
   */
  note: string;
  /** Proof of transfer: a key from GET /upload/presign?folder=private, uploaded by this student. */
  proofKey?: string;
}
