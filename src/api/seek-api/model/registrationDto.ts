/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { RegistrationDtoKind } from './registrationDtoKind';
import type { RegistrationDtoStatus } from './registrationDtoStatus';

export interface RegistrationDto {
  kind: RegistrationDtoKind;
  number: string;
  /** Always false: Seek does not check numbers against the registers. Use status. */
  verified: boolean;
  /** Scottish landlord registration only: application made, not yet decided; number holds the application reference. */
  pending: boolean;
  /** DECLARED, INVALID_FORMAT or PENDING (Scottish landlord registration applied for, not yet decided). */
  status: RegistrationDtoStatus;
}
