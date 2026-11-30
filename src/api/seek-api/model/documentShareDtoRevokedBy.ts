/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * Who stopped the share; a student's own stop (or an expired, never-revoked share) can be reopened.
 * @nullable
 */
export type DocumentShareDtoRevokedBy = typeof DocumentShareDtoRevokedBy[keyof typeof DocumentShareDtoRevokedBy] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const DocumentShareDtoRevokedBy = {
  system: 'system',
  student: 'student',
} as const;
