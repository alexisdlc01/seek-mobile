/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { UpdateBankTransferInstructionsDtoBankTransfer } from './updateBankTransferInstructionsDtoBankTransfer';

export interface UpdateBankTransferInstructionsDto {
  /**
   * Free-text note for paying this tenancy by bank transfer.
   * @maxLength 1000
   */
  bankTransferInstructions?: string;
  /**
   * UK account tenants pay into. null removes it.
   * @nullable
   */
  bankTransfer?: UpdateBankTransferInstructionsDtoBankTransfer;
}
