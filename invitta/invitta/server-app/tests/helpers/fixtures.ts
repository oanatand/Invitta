import { randomUUID } from "node:crypto";
import { guestGroups, guests, invitations, invoices, users, type MenuType } from "@/db/schema";
import { PLANS } from "@/lib/billing";
import type { RsvpStatus } from "@/lib/report/compute";
import type { TestDb } from "./test-db";

/** A paid invoice for the invitation, which is what makes its public link and RSVP live. */
export async function payInvitation(db: TestDb, userId: string, invitationId: string) {
  await db.insert(invoices).values({
    userId,
    invitationId,
    number: `INV-TEST-${randomUUID()}`,
    plan: PLANS.premium.name,
    amountCents: PLANS.premium.amountCents,
  });
}

export async function seedInvitation(db: TestDb, opts: { email?: string; slug?: string; paid?: boolean } = {}) {
  const [user] = await db
    .insert(users)
    .values({ email: opts.email ?? `${randomUUID()}@test.ro`, name: "Ioana & Andrei", passwordHash: "x" })
    .returning();
  const [inv] = await db
    .insert(invitations)
    .values({ userId: user.id, slug: opts.slug ?? randomUUID(), modelSlug: "minimal-ivory", content: {} })
    .returning();
  if (opts.paid) await payInvitation(db, user.id, inv.id);
  return { user, inv };
}

export async function seedGroup(
  db: TestDb,
  invitationId: string,
  g: { name: string; status?: RsvpStatus; people?: number; menu?: MenuType | null; message?: string | null; members?: string[] },
) {
  const [group] = await db
    .insert(guestGroups)
    .values({
      invitationId,
      name: g.name,
      status: g.status ?? "asteptare",
      people: g.people ?? 1,
      menu: g.menu ?? null,
      message: g.message ?? null,
    })
    .returning();
  const members = g.members ?? [g.name];
  await db.insert(guests).values(
    members.map((name, i) => ({ groupId: group.id, invitationId, name, isPartner: i > 0, position: i })),
  );
  return group;
}
