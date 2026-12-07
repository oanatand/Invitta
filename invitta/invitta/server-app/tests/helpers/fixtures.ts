import { randomUUID } from "node:crypto";
import { guestGroups, guests, invitations, users, type MenuType } from "@/db/schema";
import type { ReportRow, RsvpStatus } from "@/lib/report/compute";
import type { TestDb } from "./test-db";

/** A report row with sensible defaults. */
export const row = (r: Partial<ReportRow> & Pick<ReportRow, "name" | "status">): ReportRow => ({
  id: randomUUID(),
  people: r.status === "refuzat" ? 0 : 1,
  menu: null,
  message: null,
  ...r,
});

export async function seedInvitation(db: TestDb, opts: { email?: string; slug?: string } = {}) {
  const [user] = await db
    .insert(users)
    .values({ email: opts.email ?? `${randomUUID()}@test.ro`, name: "Ioana & Andrei", passwordHash: "x" })
    .returning();
  const [inv] = await db
    .insert(invitations)
    .values({ userId: user.id, slug: opts.slug ?? randomUUID(), modelSlug: "minimal-ivory", content: {} })
    .returning();
  return { user, inv };
}

export async function seedGroup(
  db: TestDb,
  invitationId: string,
  g: { name: string; status?: RsvpStatus; people?: number; menu?: MenuType | null; members?: string[] },
) {
  const [group] = await db
    .insert(guestGroups)
    .values({ invitationId, name: g.name, status: g.status ?? "asteptare", people: g.people ?? 1, menu: g.menu ?? null })
    .returning();
  const members = g.members ?? [g.name];
  await db.insert(guests).values(
    members.map((name, i) => ({ groupId: group.id, invitationId, name, isPartner: i > 0, position: i })),
  );
  return group;
}
