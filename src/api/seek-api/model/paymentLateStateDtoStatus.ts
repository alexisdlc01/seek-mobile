/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export type PaymentLateStateDtoStatus = typeof PaymentLateStateDtoStatus[keyof typeof PaymentLateStateDtoStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PaymentLateStateDtoStatus = {
  SCHEDULED: 'SCHEDULED',
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  LATE: 'LATE',
  CANCELLED: 'CANCELLED',
} as const;
