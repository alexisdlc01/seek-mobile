/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export type PaymentDisputeStatus = typeof PaymentDisputeStatus[keyof typeof PaymentDisputeStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PaymentDisputeStatus = {
  OPEN: 'OPEN',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  CLOSED: 'CLOSED',
} as const;
