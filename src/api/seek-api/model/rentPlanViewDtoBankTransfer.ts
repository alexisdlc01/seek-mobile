/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { BankTransferDetails } from './bankTransferDetails';

/**
 * Account to pay rent into by bank transfer. Use each payment's `reference`.
 * @nullable
 */
export type RentPlanViewDtoBankTransfer = BankTransferDetails | null;
