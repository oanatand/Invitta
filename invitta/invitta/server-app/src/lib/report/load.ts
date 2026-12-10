import { desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { guestGroups } from "@/db/schema";
import type { ReportRow } from "./compute";

/** The guest groups of one invitation, shaped for the report, newest entry first. Callers must check ownership first. */
export function loadReportRows(invitationId: string): Promise<ReportRow[]> {
  return db
    .select({
      id: guestGroups.id,
      name: guestGroups.name,
      status: guestGroups.status,
      people: guestGroups.people,
      menu: guestGroups.menu,
      message: guestGroups.message,
    })
    .from(guestGroups)
    .where(eq(guestGroups.invitationId, invitationId))
    .orderBy(desc(guestGroups.createdAt), desc(guestGroups.id));
}
