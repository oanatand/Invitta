import { randomUUID } from "node:crypto";
import type { ReportRow } from "@/lib/report/compute";

/** A report row with sensible defaults (pure: no database involved). */
export const row = (r: Partial<ReportRow> & Pick<ReportRow, "name" | "status">): ReportRow => ({
  id: randomUUID(),
  people: r.status === "refuzat" ? 0 : 1,
  menu: null,
  message: null,
  ...r,
});
