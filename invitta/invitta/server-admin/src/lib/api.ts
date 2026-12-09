export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/** Thin fetch wrapper. Requests go to /api/*, which next.config.ts proxies to server-app. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: init.method ?? (init.body !== undefined ? "POST" : "GET"),
    headers: init.body !== undefined ? { "content-type": "application/json" } : undefined,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "A apărut o eroare.", data?.details);
  return data as T;
}

/* ---------- Response shapes (mirror server-app) ---------- */

export type ApiUser = { id: string; email: string; name: string; phone: string | null };
export type InvitationSummary = { id: string; slug: string; modelSlug: string; /** Each invitation is paid for on its own. */ paid?: boolean };
export type MeResponse = { user: ApiUser | null; invitations: InvitationSummary[]; /** Only sent by an older server: one flag for the whole account. */ paid?: boolean };

export type Invitation = InvitationSummary & {
  userId: string;
  content: Record<string, any>;
  createdAt: string;
  updatedAt: string;
};

export type RsvpStatus = "confirmat" | "asteptare" | "refuzat";
export type MenuType = "standard" | "vegetarian" | "vegan";
export type TableShape = "round" | "rect" | "square" | "oval" | "presidium";

export type GuestMember = { id: string; name: string; isPartner: boolean; tableId: string | null };
export type GuestGroup = {
  id: string;
  name: string;
  status: RsvpStatus;
  people: number;
  menu: MenuType | null;
  message: string | null;
  members: GuestMember[];
  /** When the answer arrived (ISO string). */
  createdAt: string;
};
export type SeatingTable = {
  id: string;
  name: string;
  seats: number;
  shape: TableShape;
  color: string;
  notes: string | null;
  guests: { id: string; name: string }[];
};
/** Same figures as the RSVP report (server-app lib/report/compute.ts). */
export type Stats = {
  totalGuests: number;
  invitationsSent: number;
  responses: number;
  yes: number;
  attendees: number;
  no: number;
  pending: number;
};
/* RSVP report — mirrors server-app src/lib/report/compute.ts */
export type ReportKpiKey = "totalGuests" | "invitationsSent" | "responses" | "pending" | "yes" | "attendees";
export type ReportStatusKey = "da" | "nu" | "fara_raspuns";
export type ReportMenuBar = MenuType | "fara_meniu";
export type ReportRowView = {
  id: string;
  name: string;
  status: ReportStatusKey;
  statusLabel: string;
  menu: MenuType | null;
  menuLabel: string | null;
  attendees: number | null;
  /** The stored head count, whatever the answer (for editing the entry). */
  people: number;
  mentions: string | null;
};
export type Report = {
  kpis: Record<ReportKpiKey, number>;
  funnel: { key: ReportKpiKey; label: string; value: number }[];
  status: { key: ReportStatusKey; label: string; count: number; percent: number }[];
  menus: { menu: MenuType; label: string; portions: number }[];
  responseRate: { percent: number; responses: number; sent: number };
  rows: ReportRowView[];
};
export type ReportEvent = { id: string; name: string };
/** Mirrors server-app src/lib/report/filters.ts. Empty = all data. */
export type ReportFilters = {
  q?: string;
  guests?: string[];
  status?: ReportStatusKey[];
  menu?: ReportMenuBar[];
  mentions?: boolean;
  plusOne?: boolean;
};
export type ReportResponse = {
  event: ReportEvent & { totalGuests: number };
  filters: ReportFilters;
  filtered: boolean;
  /** All guests of the event (options for the name multi-select). */
  guests: { id: string; name: string }[];
  report: Report;
};

export type InvoiceRow = {
  id: string;
  number: string;
  plan: string;
  invitationId?: string | null;
  amountCents: number;
  currency: string;
  issuedAt: string;
};
