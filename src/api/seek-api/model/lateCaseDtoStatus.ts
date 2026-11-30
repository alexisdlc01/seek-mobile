/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export type LateCaseDtoStatus = typeof LateCaseDtoStatus[keyof typeof LateCaseDtoStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const LateCaseDtoStatus = {
  SCHEDULED: 'SCHEDULED',
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  LATE: 'LATE',
  CANCELLED: 'CANCELLED',
} as const;
