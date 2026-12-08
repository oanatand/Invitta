import { requireUser } from "@/lib/auth";
import { json, route, type IdParams } from "@/lib/http";
import { ownedInvitation } from "@/lib/ownership";
import { computeReport } from "@/lib/report/compute";
import { loadReportRows } from "@/lib/report/load";

/** Headline numbers for the dashboard home — same calculation as the RSVP report. */
export const GET = route<IdParams>(async (_req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const inv = await ownedInvitation(user.id, id);
  const report = computeReport(await loadReportRows(inv.id));
  const count = (key: string) => report.status.find((s) => s.key === key)?.count ?? 0;
  return json({ ...report.kpis, no: count("nu"), pending: count("fara_raspuns") });
});
