import { uploadControllerDownload } from "@/src/api/seek-api/upload";
import * as WebBrowser from "expo-web-browser";
import type {
  Notification,
  Repair,
  StudentPaymentDto,
  Tenancy,
} from "@/src/api/seek-api/model";

/**
 * The tenancy endpoints return populated documents (listing, landlord,
 * tenants, compliance) while the generated client types only know the raw
 * ids. These views describe what the API really sends; use the `as*` helpers
 * to narrow a generated value.
 */

export type ComplianceItemView = {
  kind: string;
  severity: "high" | "medium" | "low";
  message: string;
  dueDate: string;
};

export type ListingView = {
  _id: string;
  propertyTitle?: string;
  streetAddress?: string;
  cityTown?: string;
  postcodeZIP?: string;
  nation?: "ENGLAND" | "WALES" | "SCOTLAND" | "NORTHERN_IRELAND";
  billsIncluded?: boolean;
  numOfPeople?: number;
};

export type PersonView = { _id: string; name?: string };

export type TenancyView = Omit<Tenancy, "listing" | "landlord" | "tenants"> & {
  listing: ListingView;
  landlord: PersonView;
  tenants: PersonView[];
  compliance: ComplianceItemView[];
};

export function asTenancyView(tenancy: Tenancy): TenancyView {
  return tenancy as unknown as TenancyView;
}

export function tenancyTitle(tenancy: TenancyView): string {
  return tenancy.listing?.propertyTitle || tenancy.listing?.streetAddress || "Your home";
}

export type RepairView = Omit<Repair, "reportedBy"> & {
  reportedBy: PersonView | string;
};

export type NotificationView = Notification;

const OPEN_PAYMENT_STATUSES = ["SCHEDULED", "PENDING", "LATE", "FAILED"];

export function isOpenPayment(payment: StudentPaymentDto): boolean {
  return OPEN_PAYMENT_STATUSES.includes(payment.status);
}

/** The next instalment to pay: overdue first, otherwise the soonest due. */
export function nextPayment(payments: StudentPaymentDto[]): StudentPaymentDto | undefined {
  return payments
    // The tenancy deposit is paid from its own row, never shown as "next rent".
    .filter((payment) => isOpenPayment(payment) && (payment.kind as string) !== "DEPOSIT")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
}

export function frequencyLabel(frequency: string): string {
  return frequency === "SIX_MONTHS" ? "every 6 months" : frequency === "YEARLY" ? "yearly" : "monthly";
}

/** The id of a document the API may return populated or as a bare id. */
export function idOf(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "_id" in value) {
    const id = (value as { _id?: unknown })._id;
    return typeof id === "string" ? id : undefined;
  }
  return undefined;
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const message = (error as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data?.message;
  if (Array.isArray(message)) return message.join(" ");
  if (typeof message === "string" && message.length > 0) return message;
  return fallback;
}

/** England: five weeks' rent, six when the home's rent is £50,000 a year or more (Tenant Fees Act 2019). Wales: no cap (cap and label are null). Scotland: two months' rent. Northern Ireland: one month's rent. */
export function depositCapCheck(
  tenancy: Pick<TenancyView, "monthlyRent" | "depositAmount" | "tenants" | "pendingTenants">,
  nation?: ListingView["nation"],
) {
  const weeklyRent = (tenancy.monthlyRent * 12) / 52;
  const weeks = weeklyRent > 0 ? tenancy.depositAmount / weeklyRent : 0;
  if (nation === "WALES") return { cap: null, weeks, overCap: false, label: null };
  const monthsCap = nation === "SCOTLAND" ? 2 : nation === "NORTHERN_IRELAND" ? 1 : 0;
  // monthlyRent is one tenant's share; the £50,000 threshold applies to the whole home.
  const home = tenancy.monthlyRent * Math.max(1, (tenancy.tenants?.length ?? 0) + (tenancy.pendingTenants?.length ?? 0));
  const capWeeks = home * 12 >= 5_000_000 ? 6 : 5;
  const cap = monthsCap ? tenancy.monthlyRent * monthsCap : Math.floor(weeklyRent * capWeeks);
  return {
    cap,
    weeks,
    overCap: tenancy.depositAmount > cap,
    label: monthsCap ? `${monthsCap} month${monthsCap > 1 ? "s" : ""}` : capWeeks === 6 ? "6 weeks" : "5 weeks",
  };
}

/** Scotland: 30 working days from the tenancy start (weekends skipped, bank holidays not). Northern Ireland: 28 days from receipt. Elsewhere: 30 days. */
export const depositProtectionDays = (nation?: ListingView["nation"]) => (nation === "NORTHERN_IRELAND" ? 28 : 30);

export function depositDeadline(
  tenancy: Pick<TenancyView, "startDate" | "depositReceivedAt">,
  nation?: ListingView["nation"],
): Date | null {
  if (nation !== "SCOTLAND") {
    return tenancy.depositReceivedAt ? new Date(Date.parse(tenancy.depositReceivedAt) + depositProtectionDays(nation) * 86_400_000) : null;
  }
  if (!tenancy.startDate) return null;
  const due = new Date(tenancy.startDate);
  for (let left = 30; left > 0; ) {
    due.setUTCDate(due.getUTCDate() + 1);
    if (due.getUTCDay() !== 0 && due.getUTCDay() !== 6) left--;
  }
  return due;
}

export function depositDaysLeft(
  tenancy: Pick<TenancyView, "startDate" | "depositReceivedAt">,
  nation?: ListingView["nation"],
  now = Date.now(),
): number | null {
  const due = depositDeadline(tenancy, nation);
  if (!due) return null;
  const days = (due.getTime() - now) / 86_400_000;
  return nation === "SCOTLAND" ? Math.floor(days) : Math.ceil(days); // keeps the historical rounding per nation
}

export const isWebUrl = (url?: string | null) => !!url && /^https?:\/\//i.test(url);

/** Opens a stored file (signed access URL) or a plain web link in the in-app browser. Throws when there is no usable link. */
export async function openStoredFile({ key, url }: { key?: string | null; url?: string | null }) {
  const target = key ? await uploadControllerDownload({ key }) : url;
  if (!target || !isWebUrl(target)) throw new Error("no link");
  await WebBrowser.openBrowserAsync(target);
}

export const SCHEME_NAMES: Record<string, string> = {
  DPS: "DPS (Deposit Protection Service)",
  TDS: "TDS (Tenancy Deposit Scheme)",
  MYDEPOSITS: "mydeposits",
  SAFEDEPOSITS_SCOTLAND: "SafeDeposits Scotland",
  LPS_SCOTLAND: "Letting Protection Service Scotland",
  MYDEPOSITS_SCOTLAND: "mydeposits Scotland",
  TDS_NORTHERN_IRELAND: "TDS Northern Ireland",
  MYDEPOSITS_NORTHERN_IRELAND: "mydeposits Northern Ireland",
  LPS_NORTHERN_IRELAND: "Letting Protection Service Northern Ireland",
};
