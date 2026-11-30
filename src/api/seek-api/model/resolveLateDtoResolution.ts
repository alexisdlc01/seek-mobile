/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * RECEIVED: paid by bank transfer (the row becomes PAID, no fee). DISMISSED: stop the reminders.
 */
export type ResolveLateDtoResolution = typeof ResolveLateDtoResolution[keyof typeof ResolveLateDtoResolution];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResolveLateDtoResolution = {
  RECEIVED: 'RECEIVED',
  DISMISSED: 'DISMISSED',
} as const;
