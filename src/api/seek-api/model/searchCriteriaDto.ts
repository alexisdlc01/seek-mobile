/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

export interface SearchCriteriaDto {
  /** Bedrooms of the property, 1–5 (5 = 5+). Empty = any. */
  bedrooms: number[];
  /** Whole pounds per person per month. Null = no max. */
  maxRentPerPerson: number | null;
  /** From the student's university campus. Null = any. */
  maxDistanceKm: number | null;
  savedAt?: string | null;
}
