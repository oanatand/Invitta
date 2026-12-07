import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { guestGroups, guests, type MenuType } from "@/db/schema";
import { normalizeName } from "./normalize";

export { normalizeName };

export type PublicRsvp = {
  name: string;
  attend: boolean;
  people: number;
  menu?: MenuType | null;
  message?: string | null;
};

/** What was stored, e.g. for the email to the couple. `name` is the group name (the couple's spelling when matched). */
export type RecordedRsvp = {
  matched: boolean;
  groupId: string;
  answer: { name: string; attend: boolean; people: number; menu: MenuType | null; message: string | null };
};

/**
 * Records a guest's answer from the public link. If exactly one pending ("asteptare") group of the
 * invitation has the same name (see `normalizeName`), that group is updated; with zero or several
 * matches a new group is created, as before.
 */
export async function recordPublicRsvp(invitationId: string, body: PublicRsvp): Promise<RecordedRsvp> {
  const people = body.attend ? body.people : 0;
  const answer = {
    status: body.attend ? ("confirmat" as const) : ("refuzat" as const),
    people,
    menu: body.attend ? (body.menu ?? "standard") : null,
    message: body.message || null,
  };
  const recorded = (name: string) => ({
    name,
    attend: body.attend,
    people: answer.people,
    menu: answer.menu,
    message: answer.message,
  });
  // One seatable person per attendee (at least the guest themself).
  const seats = Math.max(1, people);

  return db.transaction(async (tx) => {
    const pending = await tx
      .select({ id: guestGroups.id, name: guestGroups.name })
      .from(guestGroups)
      .where(and(eq(guestGroups.invitationId, invitationId), eq(guestGroups.status, "asteptare")));
    const key = normalizeName(body.name);
    const matches = pending.filter((g) => normalizeName(g.name) === key);

    if (matches.length === 1) {
      const group = matches[0];
      // Keep the name the couple typed; only the answer changes.
      await tx.update(guestGroups).set(answer).where(eq(guestGroups.id, group.id));
      // Keep existing members (and their seats); add "+n" or drop trailing members to fit the count.
      const members = await tx
        .select({ id: guests.id })
        .from(guests)
        .where(eq(guests.groupId, group.id))
        .orderBy(asc(guests.position));
      if (members.length > seats) {
        await tx.delete(guests).where(inArray(guests.id, members.slice(seats).map((m) => m.id)));
      } else if (members.length < seats) {
        await tx.insert(guests).values(
          Array.from({ length: seats - members.length }, (_, k) => {
            const i = members.length + k;
            return { groupId: group.id, invitationId, name: `${group.name} +${i}`, isPartner: i > 0, position: i };
          }),
        );
      }
      return { matched: true, groupId: group.id, answer: recorded(group.name) };
    }

    const [group] = await tx
      .insert(guestGroups)
      .values({ invitationId, name: body.name, ...answer })
      .returning({ id: guestGroups.id });
    await tx.insert(guests).values(
      Array.from({ length: seats }, (_, i) => ({
        groupId: group.id,
        invitationId,
        name: i === 0 ? body.name : `${body.name} +${i}`,
        isPartner: i > 0,
        position: i,
      })),
    );
    return { matched: false, groupId: group.id, answer: recorded(body.name) };
  });
}
