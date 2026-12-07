import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { invitations } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { json, route } from "@/lib/http";
import { eventName } from "@/lib/report/event-name";

const field = (key: string) => sql<unknown>`${invitations.content} -> ${key}`;

/** The signed-in organizer's events for the report selector: only their own, newest first. */
export const GET = route(async () => {
  const user = await requireUser();
  // Only the fields the name needs — `content` can hold megabytes of uploaded images.
  const rows = await db
    .select({
      id: invitations.id,
      brideFirst: field("brideFirst"),
      groomFirst: field("groomFirst"),
      headerReplacement: field("headerReplacement"),
      date: field("date"),
      dateLabel: field("dateLabel"),
    })
    .from(invitations)
    .where(eq(invitations.userId, user.id))
    .orderBy(desc(invitations.createdAt));
  return json({ events: rows.map(({ id, ...c }) => ({ id, name: eventName(c) })) });
});
