import { eq } from "drizzle-orm";
import { after } from "next/server";
import { z } from "zod";
import { db } from "@/db/client";
import { invitations } from "@/db/schema";
import { invitationHasPaid } from "@/lib/billing";
import { ApiError, json, parseBody, route, type SlugParams } from "@/lib/http";
import { recordPublicRsvp } from "@/lib/rsvp";
import { emailCoupleAboutAnswer } from "@/lib/rsvp-email";
import { publicBaseUrl } from "@/lib/url";

const Body = z.object({
  name: z.string().trim().min(1).max(160),
  attend: z.boolean(),
  people: z.number().int().min(1).max(10).default(1),
  menu: z.enum(["standard", "vegetarian", "vegan"]).nullable().optional(),
  message: z.string().trim().max(2000).nullable().optional(),
});

/**
 * Public (no auth): a guest answers a paid invitation. Updates the matching pending guest the couple
 * already added, or creates a new RSVP entry (see `recordPublicRsvp`), then emails the couple.
 */
export const POST = route<SlugParams>(async (req, { params }) => {
  const { slug } = await params;
  const [inv] = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.slug, slug)).limit(1);
  if (!inv || !(await invitationHasPaid(inv.id))) throw new ApiError(404, "Invitația nu a fost găsită.");
  const body = await parseBody(req, Body);
  const { answer } = await recordPublicRsvp(inv.id, body);
  // The address of the site for the "Vezi toate confirmările" link (APP_URL, or the one the guest is on).
  const siteUrl = publicBaseUrl(req);
  // After the guest got their answer: email the couple — for an updated guest as well as a new one.
  // A mail problem must never fail the RSVP.
  after(async () => {
    try {
      await emailCoupleAboutAnswer(inv.id, answer, siteUrl);
    } catch (e) {
      console.error("[rsvp-email] could not notify the couple:", e);
    }
  });
  return json({ ok: true }, { status: 201 });
});
