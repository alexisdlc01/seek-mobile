/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export interface BankTransferDetailsDto {
  /** @maxLength 70 */
  accountName: string;
  /** 6 digits; dashes and spaces are accepted and removed. */
  sortCode: string;
  /** 8 digits; spaces are accepted and removed. */
  accountNumber: string;
}
