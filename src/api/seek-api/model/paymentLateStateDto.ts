/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { PaymentLateStateDtoStatus } from './paymentLateStateDtoStatus';
import type { PaymentLateStateDtoLateResolution } from './paymentLateStateDtoLateResolution';
import type { PaymentLateStateDtoDispute } from './paymentLateStateDtoDispute';

export interface PaymentLateStateDto {
  payment: string;
  status: PaymentLateStateDtoStatus;
  reference: string;
  /** @nullable */
  lateFlaggedAt: string | null;
  /** @nullable */
  lateResolvedAt: string | null;
  /** @nullable */
  lateResolution: PaymentLateStateDtoLateResolution;
  /** @nullable */
  lateEscalatedAt: string | null;
  /** @nullable */
  dispute: PaymentLateStateDtoDispute;
}
