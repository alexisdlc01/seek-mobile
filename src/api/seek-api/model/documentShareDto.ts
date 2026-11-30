/**
 * import { AxiosError, AxiosResponse } from 'axios';
 */
import type { ShareViewerDto } from './shareViewerDto';
import type { DocumentShareDtoListing } from './documentShareDtoListing';
import type { DocumentShareDtoRevokedBy } from './documentShareDtoRevokedBy';

export interface DocumentShareDto {
  _id: string;
  viewer: ShareViewerDto;
  /** @nullable */
  listing: DocumentShareDtoListing;
  /** @nullable */
  application: string | null;
  expiresAt: string;
  /** @nullable */
  revokedAt: string | null;
  /**
   * Who stopped the share; a student's own stop (or an expired, never-revoked share) can be reopened.
   * @nullable
   */
  revokedBy: DocumentShareDtoRevokedBy;
  /** Not revoked and not yet expired. */
  active: boolean;
}
