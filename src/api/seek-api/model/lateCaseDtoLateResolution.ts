/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * @nullable
 */
export type LateCaseDtoLateResolution = typeof LateCaseDtoLateResolution[keyof typeof LateCaseDtoLateResolution] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const LateCaseDtoLateResolution = {
  RECEIVED: 'RECEIVED',
  DISMISSED: 'DISMISSED',
} as const;
