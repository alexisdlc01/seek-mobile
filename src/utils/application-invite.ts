import { AXIOS_INSTANCE } from "./custom-axios";
import type { ApplicationDto } from "../api/seek-api/model";

export type ApplicationInvite = {
  inviteToken: string;
  expiresAt: string;
};

/**
 * Mints a fresh invite secret for an application.
 *
 * The application id is a route parameter and travels in shareable chat URLs,
 * so it cannot be what authorizes joining. The share link carries this secret
 * alongside it, and minting a new one invalidates whatever was shared before.
 *
 * Hand-written rather than generated: run `npx orval` after the next swagger
 * export to replace this with the typed client function.
 */
export async function createApplicationInvite(
  applicationId: string,
): Promise<ApplicationInvite> {
  const { data } = await AXIOS_INSTANCE.post<ApplicationInvite>(
    `/application/${applicationId}/invite`,
  );
  return data;
}

/** Stages where a housemate can still leave (the backend refuses otherwise). */
export const OPEN_STAGES: readonly string[] = ["NOT_SENT", "SENT", "VIEWED"];

/** Closed applications stay as history; the student may apply again. */
export const CLOSED_STAGES: readonly string[] = ["REJECTED", "WITHDRAWN"];

/** Closed, or accepted but its tenancy has ended (`tenancyEnded` from GET /application/mine): a former tenant may apply again. */
export const isClosedApplication = (application: { stage: string; tenancyEnded?: boolean }): boolean =>
  CLOSED_STAGES.includes(application.stage) || application.tenancyEnded === true;

/** A landlord rejection blocks a new application for 6 calendar months; null when not blocked (WITHDRAWN and legacy rejections have no `rejectedAt`). */
export function reapplyFrom(application: { stage: string }): Date | null {
  const rejectedAt = (application as { rejectedAt?: string | null }).rejectedAt;
  if (application.stage !== "REJECTED" || !rejectedAt) return null;
  const from = new Date(rejectedAt);
  if (Number.isNaN(from.getTime())) return null;
  const day = from.getUTCDate();
  from.setUTCDate(1);
  from.setUTCMonth(from.getUTCMonth() + 6);
  // Aug 31 + 6 months is Feb 28/29, not early March.
  from.setUTCDate(Math.min(day, new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, 0)).getUTCDate()));
  return from.getTime() > Date.now() ? from : null;
}

/** Removes the current user from an application group. Hand-written, as above. */
export async function leaveApplication(applicationId: string): Promise<void> {
  await AXIOS_INSTANCE.patch(`/application/${applicationId}/leave`);
}

/** Group admins: the creator, and the landlord once the application is sent. */
export function isApplicationAdmin(
  application: ApplicationDto | undefined,
  userId: string | undefined,
): boolean {
  if (!application || !userId) return false;
  return (
    application.owner === userId ||
    (application.landlord === userId && application.stage !== "NOT_SENT")
  );
}
