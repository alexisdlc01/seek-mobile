/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export interface BankTransferDetails {
  /** @maxLength 70 */
  accountName: string;
  /** 6 digits, no dashes. */
  sortCode: string;
  /** 8 digits. */
  accountNumber: string;
}
