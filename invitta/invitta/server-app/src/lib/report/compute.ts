/**
 * RSVP report — the single source of truth for every number shown in the dashboard, the /stats
 * endpoint and the exports. Pure functions only (no DB, no I/O), so every consumer that passes the
 * same rows gets the same figures.
 *
 * Terms (product definitions):
 * - Total invitați       = number of guest groups (the "titular" entries) of the event
 * - Invitații trimise    = see `SentSource` (phase 1: equal to "Răspunsuri primite")
 * - Răspunsuri primite   = groups that answered Da or Nu
 * - Răspunsuri „Da”      = groups with status `confirmat`
 * - Participanți reali   = sum of `people` over the `confirmat` groups (guest + companions)
 * - Rata de răspuns      = Răspunsuri primite / Invitații trimise × 100 (0 when the denominator is 0)
 */

export const MENU_TYPES = ["standard", "vegetarian", "vegan"] as const;
export type MenuType = (typeof MENU_TYPES)[number];
export type RsvpStatus = "confirmat" | "asteptare" | "refuzat";

/** What the report needs from one guest group. */
export type ReportRow = {
  id: string;
  name: string;
  status: RsvpStatus;
  people: number;
  menu: MenuType | null;
  /** Shown as „Mențiuni speciale”. */
  message: string | null;
};

export type StatusKey = "da" | "nu" | "fara_raspuns";

export const STATUS_LABEL: Record<StatusKey, string> = {
  da: "Da",
  nu: "Nu",
  fara_raspuns: "Fără răspuns",
};

export const MENU_LABEL: Record<MenuType, string> = {
  standard: "Standard",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
};

/** Bars of the menu chart: the 3 menu types + confirmed guests without a menu, always in this order. */
export const MENU_BARS = [...MENU_TYPES, "fara_meniu"] as const;
export type MenuBar = (typeof MENU_BARS)[number];
export const MENU_BAR_LABEL: Record<MenuBar, string> = { ...MENU_LABEL, fara_meniu: "Fără meniu" };

export const KPI_LABEL = {
  totalGuests: "Total invitați",
  invitationsSent: "Invitații trimise",
  responses: "Răspunsuri primite",
  yes: "Răspunsuri „Da”",
  attendees: "Participanți reali",
} as const;

export type KpiKey = keyof typeof KPI_LABEL;
export type Kpis = Record<KpiKey, number>;

export const statusKey = (s: RsvpStatus): StatusKey =>
  s === "confirmat" ? "da" : s === "refuzat" ? "nu" : "fara_raspuns";

const isResponse = (r: ReportRow) => r.status !== "asteptare";
const isYes = (r: ReportRow) => r.status === "confirmat";

/**
 * How many invitations count as "sent". Phase 1: the couple copies the public link and sends it by
 * hand, so the platform cannot know — "sent" equals "responses". When the app starts sending the
 * link itself, pass a different source (e.g. rows with an `invitedAt`) without touching the rest.
 */
export type SentSource = (rows: readonly ReportRow[]) => number;
export const sentFromResponses: SentSource = (rows) => rows.filter(isResponse).length;

/** `part / whole × 100`, rounded to one decimal; 0 when `whole` is 0 (never NaN/Infinity). */
export function percent(part: number, whole: number): number {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

export function computeKpis(rows: readonly ReportRow[], sent: SentSource = sentFromResponses): Kpis {
  const yesRows = rows.filter(isYes);
  return {
    totalGuests: rows.length,
    invitationsSent: sent(rows),
    responses: rows.filter(isResponse).length,
    yes: yesRows.length,
    attendees: yesRows.reduce((sum, r) => sum + r.people, 0),
  };
}

/** Funnel stages in product order. The last stage may exceed the previous one (companions). */
export const FUNNEL_ORDER: readonly KpiKey[] = ["totalGuests", "invitationsSent", "responses", "yes", "attendees"];

export type ReportRowView = {
  id: string;
  name: string;
  status: StatusKey;
  statusLabel: string;
  menu: MenuType | null;
  menuLabel: string | null;
  /** Persons attending for this row (guest + companions); null (shown „—”) unless the answer is Da. */
  attendees: number | null;
  /** „Mențiuni speciale”, full text; null when empty. */
  mentions: string | null;
};

export type Report = {
  kpis: Kpis;
  funnel: { key: KpiKey; label: string; value: number }[];
  status: { key: StatusKey; label: string; count: number; percent: number }[];
  /**
   * Always the 4 bars (3 menu types + „Fără meniu”), fixed order, including zeros. Counts portions
   * (people), Da only — so the bars always add up to „Participanți reali”.
   */
  menus: { menu: MenuBar; label: string; portions: number }[];
  responseRate: { percent: number; responses: number; sent: number };
  rows: ReportRowView[];
};

export function toRowView(r: ReportRow): ReportRowView {
  const status = statusKey(r.status);
  const mentions = r.message?.trim() ? r.message : null;
  return {
    id: r.id,
    name: r.name,
    status,
    statusLabel: STATUS_LABEL[status],
    menu: r.menu,
    menuLabel: r.menu ? MENU_LABEL[r.menu] : null,
    attendees: status === "da" ? r.people : null,
    mentions,
  };
}

export function computeReport(rows: readonly ReportRow[], sent: SentSource = sentFromResponses): Report {
  const kpis = computeKpis(rows, sent);

  const counts: Record<StatusKey, number> = { da: 0, nu: 0, fara_raspuns: 0 };
  for (const r of rows) counts[statusKey(r.status)] += 1;

  // A group's menu applies to all its members, so a confirmed group adds `people` portions.
  const portions: Record<MenuBar, number> = { standard: 0, vegetarian: 0, vegan: 0, fara_meniu: 0 };
  for (const r of rows) if (isYes(r)) portions[r.menu ?? "fara_meniu"] += r.people;

  return {
    kpis,
    funnel: FUNNEL_ORDER.map((key) => ({ key, label: KPI_LABEL[key], value: kpis[key] })),
    status: (Object.keys(STATUS_LABEL) as StatusKey[]).map((key) => ({
      key,
      label: STATUS_LABEL[key],
      count: counts[key],
      percent: percent(counts[key], kpis.totalGuests),
    })),
    menus: MENU_BARS.map((menu) => ({ menu, label: MENU_BAR_LABEL[menu], portions: portions[menu] })),
    responseRate: {
      percent: percent(kpis.responses, kpis.invitationsSent),
      responses: kpis.responses,
      sent: kpis.invitationsSent,
    },
    rows: rows.map(toRowView),
  };
}
