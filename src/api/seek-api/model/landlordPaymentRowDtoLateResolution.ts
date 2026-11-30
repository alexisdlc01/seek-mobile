/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * @nullable
 */
export type LandlordPaymentRowDtoLateResolution = typeof LandlordPaymentRowDtoLateResolution[keyof typeof LandlordPaymentRowDtoLateResolution] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const LandlordPaymentRowDtoLateResolution = {
  RECEIVED: 'RECEIVED',
  DISMISSED: 'DISMISSED',
} as const;
