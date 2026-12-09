import { z } from "zod";
import { normalizeName } from "@/lib/normalize";
import { MENU_BARS, statusKey, type MenuBar, type ReportRow, type StatusKey } from "./compute";

/**
 * Dashboard filters (US-9). Different filters combine with AND; the values inside one multi-value
 * filter (several names, statuses or menus) combine with OR. An empty filter object = all data.
 */
export type ReportFilters = {
  /** Partial name search, ignoring case, diacritics and surrounding spaces. */
  q?: string;
  /** Multi-select of guests (group ids). */
  guests?: string[];
  /** Confirmat (da) / Refuzat (nu) / Fără răspuns. */
  status?: StatusKey[];
  /** Menu chosen by the group; „fara_meniu” = no menu chosen. */
  menu?: MenuBar[];
  /** Only guests with special mentions. */
  mentions?: boolean;
  /** Only confirmed groups of more than one person (guest coming with companions). */
  plusOne?: boolean;
};

const STATUS_KEYS = ["da", "nu", "fara_raspuns"] as const;

const list = <T extends z.ZodType>(item: T) => z.array(item).max(500).optional();

/** Query-string shape: ?q=rad&guest=<id>&guest=<id>&status=da&menu=vegan&mentions=1&plusOne=1 */
const QuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  guests: list(z.uuid()),
  status: list(z.enum(STATUS_KEYS)),
  menu: list(z.enum(MENU_BARS)),
  mentions: z.enum(["1", "true"]).optional(),
  plusOne: z.enum(["1", "true"]).optional(),
});

/** Parses filters from URL search params; throws ZodError (→ 422) on unknown values. */
export function parseReportFilters(params: URLSearchParams): ReportFilters {
  const many = (key: string) => {
    const v = params.getAll(key).filter(Boolean);
    return v.length ? v : undefined;
  };
  const raw = QuerySchema.parse({
    q: params.get("q") || undefined,
    guests: many("guest"),
    status: many("status"),
    menu: many("menu"),
    mentions: params.get("mentions") || undefined,
    plusOne: params.get("plusOne") || undefined,
  });
  return {
    ...(raw.q ? { q: raw.q } : {}),
    ...(raw.guests ? { guests: raw.guests } : {}),
    ...(raw.status ? { status: raw.status } : {}),
    ...(raw.menu ? { menu: raw.menu } : {}),
    ...(raw.mentions ? { mentions: true } : {}),
    ...(raw.plusOne ? { plusOne: true } : {}),
  };
}

export const hasActiveFilters = (f: ReportFilters) =>
  Boolean(f.q?.trim() || f.guests?.length || f.status?.length || f.menu?.length || f.mentions || f.plusOne);

/** Rows that satisfy every active filter. */
export function applyFilters(rows: readonly ReportRow[], f: ReportFilters): ReportRow[] {
  const q = f.q ? normalizeName(f.q) : "";
  const guests = f.guests?.length ? new Set(f.guests) : null;
  const status = f.status?.length ? new Set(f.status) : null;
  const menu = f.menu?.length ? new Set(f.menu) : null;
  return rows.filter(
    (r) =>
      (!q || normalizeName(r.name).includes(q)) &&
      (!guests || guests.has(r.id)) &&
      (!status || status.has(statusKey(r.status))) &&
      (!menu || menu.has(r.menu ?? "fara_meniu")) &&
      (!f.mentions || Boolean(r.message?.trim())) &&
      (!f.plusOne || (r.status === "confirmat" && r.people > 1)),
  );
}
