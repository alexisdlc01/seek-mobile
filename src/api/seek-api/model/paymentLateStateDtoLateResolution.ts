/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * @nullable
 */
export type PaymentLateStateDtoLateResolution = typeof PaymentLateStateDtoLateResolution[keyof typeof PaymentLateStateDtoLateResolution] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PaymentLateStateDtoLateResolution = {
  RECEIVED: 'RECEIVED',
  DISMISSED: 'DISMISSED',
} as const;
