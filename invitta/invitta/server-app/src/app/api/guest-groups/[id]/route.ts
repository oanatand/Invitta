import { asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { guestGroups, guests } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { json, parseBody, route, type IdParams } from "@/lib/http";
import { ownedGroup } from "@/lib/ownership";

const Patch = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  status: z.enum(["confirmat", "asteptare", "refuzat"]).optional(),
  people: z.number().int().min(0).max(20).optional(),
  menu: z.enum(["standard", "vegetarian", "vegan"]).nullable().optional(),
  message: z.string().trim().max(2000).nullable().optional(),
});

/**
 * Edits an RSVP entry. The seatable persons (Mese) follow, as for an answer from the link: a new name
 * renames the members that still carry the generated names, and a new head count adds „+n” members
 * or drops the last ones (at least the guest themself stays).
 */
export const PATCH = route<IdParams>(async (req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const group = await ownedGroup(user.id, id);
  const body = await parseBody(req, Patch);

  const row = await db.transaction(async (tx) => {
    const [updated] = await tx.update(guestGroups).set(body).where(eq(guestGroups.id, group.id)).returning();
    const members = await tx
      .select({ id: guests.id, name: guests.name, position: guests.position })
      .from(guests)
      .where(eq(guests.groupId, group.id))
      .orderBy(asc(guests.position));

    if (body.name !== undefined && body.name !== group.name) {
      const old = group.name;
      for (const m of members) {
        const renamed = m.name === old ? body.name : m.name.startsWith(`${old} +`) ? body.name + m.name.slice(old.length) : null;
        if (renamed) await tx.update(guests).set({ name: renamed }).where(eq(guests.id, m.id));
      }
    }

    if (body.people !== undefined) {
      const seats = Math.max(1, body.people);
      if (members.length > seats) {
        await tx.delete(guests).where(inArray(guests.id, members.slice(seats).map((m) => m.id)));
      } else if (members.length < seats) {
        const next = (members.at(-1)?.position ?? -1) + 1;
        await tx.insert(guests).values(
          Array.from({ length: seats - members.length }, (_, k) => {
            const i = members.length + k;
            return { groupId: group.id, invitationId: group.invitationId, name: `${updated.name} +${i}`, isPartner: i > 0, position: next + k };
          }),
        );
      }
    }
    return updated;
  });
  return json({ group: row });
});

export const DELETE = route<IdParams>(async (_req, { params }) => {
  const user = await requireUser();
  const { id } = await params;
  const group = await ownedGroup(user.id, id);
  await db.delete(guestGroups).where(eq(guestGroups.id, group.id));
  return json({ ok: true });
});
