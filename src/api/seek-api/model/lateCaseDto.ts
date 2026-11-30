/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { LateCaseDtoStatus } from './lateCaseDtoStatus';
import type { LateCaseDtoLateResolution } from './lateCaseDtoLateResolution';
import type { LateCaseDtoDispute } from './lateCaseDtoDispute';
import type { LateCasePersonDto } from './lateCasePersonDto';

export interface LateCaseDto {
  payment: string;
  status: LateCaseDtoStatus;
  reference: string;
  /** @nullable */
  lateFlaggedAt: string | null;
  /** @nullable */
  lateResolvedAt: string | null;
  /** @nullable */
  lateResolution: LateCaseDtoLateResolution;
  /** @nullable */
  lateEscalatedAt: string | null;
  /** @nullable */
  dispute: LateCaseDtoDispute;
  /** @nullable */
  tenancy: string | null;
  tenant: LateCasePersonDto;
  /** name is the company name when set. */
  landlord: LateCasePersonDto;
  /** Pence. */
  amount: number;
  dueDate: string;
}
