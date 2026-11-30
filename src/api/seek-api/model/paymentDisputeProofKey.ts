/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/**
 * Private S3 key of the proof of transfer. Open it with GET /upload/access?key=…
 * @nullable
 */
export type PaymentDisputeProofKey = { [key: string]: unknown } | null;
