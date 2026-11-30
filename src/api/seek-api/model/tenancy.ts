/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { TenancyDepositScheme } from './tenancyDepositScheme';
import type { TenancyBankTransfer } from './tenancyBankTransfer';
import type { TenancyDocument } from './tenancyDocument';
import type { TenancyStatus } from './tenancyStatus';

export interface Tenancy {
  _id: string;
  listing: string;
  landlord: string;
  tenants: string[];
  /** Students invited to a hand-made tenancy who have not accepted yet. They move to tenants on accept. */
  pendingTenants: string[];
  /** @nullable */
  application?: string | null;
  startDate: string;
  /** @nullable */
  endDate: string | null;
  /** Rolling (periodic) tenancy, the default under the Renters' Rights Act. */
  periodic: boolean;
  /**
   * End date (exclusive London day) the tenants' notice asks for. It becomes endDate once every tenant has given notice for it.
   * @nullable
   */
  noticeEndDate: string | null;
  /** Tenants who have given notice for noticeEndDate. */
  noticeFrom: string[];
  /**
   * The tenant who first gave notice and chose the date.
   * @nullable
   */
  noticeGivenBy: string | null;
  /**
   * When the notice took effect (every tenant had given it). Set together with endDate.
   * @nullable
   */
  noticeGivenAt: string | null;
  /** Rent per tenant per month, in pence. */
  monthlyRent: number;
  /** Deposit per tenant, in pence. */
  depositAmount: number;
  /**
   * Energy fair-use allowance for the whole household, in pence per month. Usage above it is split between the tenants.
   * @nullable
   */
  energyAllowance: number | null;
  /** @nullable */
  depositScheme: TenancyDepositScheme;
  depositReference?: string;
  /** @nullable */
  depositProtectedAt: string | null;
  /**
   * When the deposit reached the landlord. It must be protected within 30 days of this date.
   * @nullable
   */
  depositReceivedAt: string | null;
  /**
   * Instructions for paying this tenancy by bank transfer.
   * @maxLength 1000
   */
  bankTransferInstructions?: string;
  /**
   * Account to pay rent into by bank transfer. Hidden from anyone but the landlord, their team, accepted tenants and Seek staff.
   * @nullable
   */
  bankTransfer?: TenancyBankTransfer;
  /**
   * When the landlord gave tenants the deposit's prescribed information.
   * @nullable
   */
  prescribedInfoSentAt: string | null;
  documents: TenancyDocument[];
  status: TenancyStatus;
  createdAt: string;
}
