import { z } from "zod";
import { computeReport, MENU_BAR_LABEL, type Report, type ReportRow } from "../compute";
import { applyFilters, hasActiveFilters, parseReportFilters, type ReportFilters } from "../filters";

/** „Datele filtrate” (the filters active in Raport) or „Toate datele” of the event (US-10). */
export const EXPORT_SCOPES = ["filtered", "all"] as const;
export type ExportScope = (typeof EXPORT_SCOPES)[number];
export const EXPORT_FORMATS = ["xlsx", "pdf"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export const SCOPE_LABEL: Record<ExportScope, string> = { filtered: "Datele filtrate", all: "Toate datele" };

/** ?format=xlsx|pdf&scope=filtered|all, plus the same filter params as the report. */
const ExportQuery = z.object({
  format: z.enum(EXPORT_FORMATS),
  scope: z.enum(EXPORT_SCOPES).default("filtered"),
});

export type ExportRequest = { format: ExportFormat; scope: ExportScope; filters: ReportFilters };

/** Throws ZodError (→ 422) on an unknown format, scope or filter value. „Toate datele” ignores filters. */
export function parseExportRequest(params: URLSearchParams): ExportRequest {
  const { format, scope } = ExportQuery.parse({
    format: params.get("format") ?? undefined,
    scope: params.get("scope") || undefined,
  });
  const filters = parseReportFilters(params);
  return { format, scope, filters: scope === "all" ? {} : filters };
}

/** Everything an export file shows; the numbers come from the dashboard's own service. */
export type ExportData = {
  eventName: string;
  generatedAt: Date;
  /** True when filters were applied (scope „filtered” with at least one active filter). */
  filtered: boolean;
  /** Human-readable active filters, e.g. „Participare: Confirmat, Fără răspuns”; empty when not filtered. */
  filterLines: string[];
  report: Report;
};

const STATUS_FILTER_LABEL = { da: "Confirmat", nu: "Refuzat", fara_raspuns: "Fără răspuns" } as const;

/** The active filters as the organizer sees them in Raport (labels of the filter bar). */
export function describeFilters(f: ReportFilters, allRows: readonly ReportRow[]): string[] {
  const lines: string[] = [];
  if (f.q?.trim()) lines.push(`Nume conține: „${f.q.trim()}”`);
  if (f.guests?.length) {
    const names = new Map(allRows.map((r) => [r.id, r.name]));
    const picked = f.guests.map((id) => names.get(id)).filter((n): n is string => Boolean(n));
    lines.push(`Invitați aleși: ${picked.length ? picked.join(", ") : "—"}`);
  }
  if (f.status?.length) lines.push(`Participare: ${f.status.map((s) => STATUS_FILTER_LABEL[s]).join(", ")}`);
  if (f.menu?.length) lines.push(`Tip meniu: ${f.menu.map((m) => MENU_BAR_LABEL[m]).join(", ")}`);
  if (f.mentions) lines.push("Doar cu mențiuni speciale");
  if (f.plusOne) lines.push("Cu însoțitori");
  return lines;
}

/** Same calculation and filters as GET /report, so the file matches the dashboard exactly. */
export function prepareExport(
  eventName: string,
  allRows: readonly ReportRow[],
  filters: ReportFilters,
  generatedAt: Date = new Date(),
): ExportData {
  const filtered = hasActiveFilters(filters);
  return {
    eventName,
    generatedAt,
    filtered,
    filterLines: filtered ? describeFilters(filters, allRows) : [],
    report: computeReport(applyFilters(allRows, filters)),
  };
}

// Organizers are in Romania: dates in files follow Bucharest time, not the server's clock.
const TZ = "Europe/Bucharest";
const RO_DAY = new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const RO_TIME = new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TZ });
const ISO_DAY = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: TZ });

/** „8 decembrie 2026, ora 18:30” */
export const formatGeneratedAt = (d: Date) => `${RO_DAY.format(d)}, ora ${RO_TIME.format(d)}`;

/** „2026-12-08” (Bucharest calendar day). */
export const exportDay = (d: Date) => ISO_DAY.format(d);

/**
 * „Raport RSVP - Ioana & Andrei - 12 iunie 2027 - 2026-12-08.xlsx”: event name and export date,
 * diacritics kept; characters Windows does not allow in file names are removed.
 */
export function exportFileName(eventName: string, format: ExportFormat, generatedAt: Date): string {
  const safe = eventName
    .replace(/\s*·\s*/g, " - ")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return `Raport RSVP - ${safe || "eveniment"} - ${exportDay(generatedAt)}.${format}`;
}

/** Content-Disposition with an ASCII fallback and the UTF-8 name (RFC 6266 / 5987). */
export function contentDisposition(fileName: string): string {
  const ascii = fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/["\\]/g, "");
  const utf8 = encodeURIComponent(fileName).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${utf8}`;
}
