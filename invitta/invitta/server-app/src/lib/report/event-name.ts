/** The invitation fields the event name is built from (all live in `invitations.content`). */
export type EventNameFields = {
  brideFirst?: unknown;
  groomFirst?: unknown;
  headerReplacement?: unknown;
  date?: unknown;
  dateLabel?: unknown;
};

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const RO_DATE = new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2027-06-12" → "12 iunie 2027"; null when not a valid ISO date. */
export function formatRoDate(iso: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(d.getTime()) ? null : RO_DATE.format(d);
}

/**
 * Display name of an event, e.g. „Ioana & Andrei · 12 iunie 2027”. Names fall back to the header
 * text, the date to the free-text date label; with nothing set it is „Eveniment fără nume”.
 */
export function eventName(c: EventNameFields): string {
  const bride = text(c.brideFirst);
  const groom = text(c.groomFirst);
  const couple = bride && groom ? `${bride} & ${groom}` : bride || groom || text(c.headerReplacement);
  const date = formatRoDate(text(c.date)) ?? text(c.dateLabel);
  return [couple || "Eveniment fără nume", date].filter(Boolean).join(" · ");
}
