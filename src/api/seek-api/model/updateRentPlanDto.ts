/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { UpdateRentPlanDtoFrequency } from './updateRentPlanDtoFrequency';

export interface UpdateRentPlanDto {
  frequency: UpdateRentPlanDtoFrequency;
  autopay?: boolean;
  notifyEveryPayment?: boolean;
  /**
   * @minimum 0
   * @maximum 14
   */
  remindDaysBefore?: number;
  /** Required (true) when switching to YEARLY; recorded when sent for SIX_MONTHS: the tenant agrees to consentText. */
  consent?: boolean;
}
