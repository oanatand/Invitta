/** "14 iunie 2026" from an ISO date; empty when there is none. */
export function longDate(iso: unknown): string {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
}

/** True when the ISO date is before today. */
export function isPast(iso: unknown): boolean {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return false;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const t = new Date();
  return new Date(y, m - 1, d).getTime() < new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
}

/** A demo wedding is always shown ahead of today (at least four months), so the countdown on the cover is running. */
export function upcoming(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const floor = Date.now() + 120 * 86400000;
  while (d.getTime() < floor) d.setFullYear(d.getFullYear() + 1);
  const p = (n: number) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` };
}

/** "14 · 06 · 2027": the date as printed on a model's card. */
export const cardDate = (isoDate: string) => isoDate.split("-").reverse().join(" · ");
