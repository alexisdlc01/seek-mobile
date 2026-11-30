/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { BankTransferDetailsDto } from './bankTransferDetailsDto';

/**
 * UK account tenants pay into. null removes it.
 * @nullable
 */
export type UpdateBankTransferInstructionsDtoBankTransfer = BankTransferDetailsDto | null;
