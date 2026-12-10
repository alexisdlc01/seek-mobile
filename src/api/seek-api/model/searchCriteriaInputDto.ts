/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */

/** Replaces the whole object. Send {} to skip. */
export interface SearchCriteriaInputDto {
  bedrooms?: number[];
  maxRentPerPerson?: number | null;
  maxDistanceKm?: number | null;
}
