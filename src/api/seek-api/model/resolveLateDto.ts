/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { ResolveLateDtoResolution } from './resolveLateDtoResolution';

export interface ResolveLateDto {
  /** RECEIVED: paid by bank transfer (the row becomes PAID, no fee). DISMISSED: stop the reminders. */
  resolution: ResolveLateDtoResolution;
}
