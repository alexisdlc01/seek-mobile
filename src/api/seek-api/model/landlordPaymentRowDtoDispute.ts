/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { PaymentDispute } from './paymentDispute';

/**
 * The tenant's "I've paid" claim. Open proofKey with GET /upload/access?key=…
 * @nullable
 */
export type LandlordPaymentRowDtoDispute = PaymentDispute | null;
