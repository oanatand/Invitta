import { requireUser } from "@/lib/auth";
import { json, route, type IdParams } from "@/lib/http";
import { ownedInvitation } from "@/lib/ownership";
import { computeReport } from "@/lib/report/compute";
import { eventName } from "@/lib/report/event-name";
import { applyFilters, hasActiveFilters, parseReportFilters } from "@/lib/report/filters";
import { loadReportRows } from "@/lib/report/load";

/**
 * RSVP report of one event (organizer only: 401 signed out, 404 for someone else's event).
 * Filters come as query params (see `parseReportFilters`); every number is recalculated on the
 * filtered rows by the same service.
 */
export const GET = route<IdParams>(async (req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const inv = await ownedInvitation(user.id, id);
  const filters = parseReportFilters(new URL(req.url).searchParams);
  const rows = await loadReportRows(inv.id);
  return json({
    event: { id: inv.id, name: eventName(inv.content), totalGuests: rows.length },
    filters,
    filtered: hasActiveFilters(filters),
    // Options for the name multi-select: every guest of the event, independent of the filters.
    guests: rows.map((r) => ({ id: r.id, name: r.name })).sort((a, b) => a.name.localeCompare(b.name, "ro")),
    report: computeReport(applyFilters(rows, filters)),
  });
});
