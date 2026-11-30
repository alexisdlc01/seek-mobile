/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { BankTransferDetails } from './bankTransferDetails';

/**
 * Account to pay rent into by bank transfer. Hidden from anyone but the landlord, their team, accepted tenants and Seek staff.
 * @nullable
 */
export type TenancyBankTransfer = BankTransferDetails | null;
