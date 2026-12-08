import { requireUser } from "@/lib/auth";
import { route, type IdParams } from "@/lib/http";
import { ownedInvitation } from "@/lib/ownership";
import { eventName } from "@/lib/report/event-name";
import { buildPdf } from "@/lib/report/export/pdf";
import { contentDisposition, exportFileName, parseExportRequest, prepareExport } from "@/lib/report/export/prepare";
import { buildXlsx } from "@/lib/report/export/xlsx";
import { loadReportRows } from "@/lib/report/load";

const CONTENT_TYPE = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pdf: "application/pdf",
} as const;

/**
 * Export of the RSVP report (US-10…12): ?format=xlsx|pdf&scope=filtered|all plus the report's filter
 * params. Same access as the report (401 signed out, 404 for someone else's event) and the same
 * calculation, so the file shows exactly the dashboard's numbers.
 */
export const GET = route<IdParams>(async (req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const inv = await ownedInvitation(user.id, id);
  const { format, filters } = parseExportRequest(new URL(req.url).searchParams);
  const rows = await loadReportRows(inv.id);
  const data = prepareExport(eventName(inv.content), rows, filters);
  const file = format === "xlsx" ? await buildXlsx(data) : await buildPdf(data);
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": CONTENT_TYPE[format],
      "Content-Disposition": contentDisposition(exportFileName(data.eventName, format, data.generatedAt)),
      "Content-Length": String(file.length),
      "Cache-Control": "no-store",
    },
  });
});
