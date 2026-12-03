/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * Format check only: DECLARED, INVALID_FORMAT or PENDING (Scottish landlord registration applied for, not yet decided).
 */
export type RegistrationDtoStatus = typeof RegistrationDtoStatus[keyof typeof RegistrationDtoStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RegistrationDtoStatus = {
  DECLARED: 'DECLARED',
  INVALID_FORMAT: 'INVALID_FORMAT',
  PENDING: 'PENDING',
} as const;
