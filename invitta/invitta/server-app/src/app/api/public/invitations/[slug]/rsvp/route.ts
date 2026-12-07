import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { invitations } from "@/db/schema";
import { ApiError, json, parseBody, route, type SlugParams } from "@/lib/http";
import { recordPublicRsvp } from "@/lib/rsvp";

const Body = z.object({
  name: z.string().trim().min(1).max(160),
  attend: z.boolean(),
  people: z.number().int().min(1).max(10).default(1),
  menu: z.enum(["standard", "vegetarian", "vegan"]).nullable().optional(),
  message: z.string().trim().max(2000).nullable().optional(),
});

/**
 * Public (no auth): a guest answers the invitation. Updates the matching pending guest the couple
 * already added, or creates a new RSVP entry (see `recordPublicRsvp`).
 */
export const POST = route<SlugParams>(async (req, { params }) => {
  const { slug } = await params;
  const [inv] = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.slug, slug)).limit(1);
  if (!inv) throw new ApiError(404, "Invitația nu a fost găsită.");
  const body = await parseBody(req, Body);
  await recordPublicRsvp(inv.id, body);
  return json({ ok: true }, { status: 201 });
});
