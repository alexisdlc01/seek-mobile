/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export interface GiveNoticeDto {
  /** The first London calendar day the tenancy no longer covers (it ends at 00:00 London time that day). At least 28 days from today in Scotland, Wales and Northern Ireland; in England at least two months away and on a rent day (the start date's day of the month). */
  endDate: string;
}
