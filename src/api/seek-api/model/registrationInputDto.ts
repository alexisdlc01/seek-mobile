/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { RegistrationInputDtoKind } from './registrationInputDtoKind';

export interface RegistrationInputDto {
  kind: RegistrationInputDtoKind;
  number: string;
  /** Scottish landlord registration only: application made, not yet decided; number holds the application reference. */
  pending?: boolean;
}
