/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * RECEIVED: paid by bank transfer. DISMISSED: the landlord stopped the reminders.
 * @nullable
 */
export type StudentPaymentDtoLateResolution = typeof StudentPaymentDtoLateResolution[keyof typeof StudentPaymentDtoLateResolution] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const StudentPaymentDtoLateResolution = {
  RECEIVED: 'RECEIVED',
  DISMISSED: 'DISMISSED',
} as const;
