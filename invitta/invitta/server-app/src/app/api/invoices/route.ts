import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { invoices } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { invitationHasPaid, nextInvoiceNumber, PLANS } from "@/lib/billing";
import { ApiError, json, parseBody, route } from "@/lib/http";
import { ownedInvitation } from "@/lib/ownership";

export const GET = route(async () => {
  const user = await requireUser();
  const rows = await db.select().from(invoices).where(eq(invoices.userId, user.id)).orderBy(desc(invoices.issuedAt));
  return json({ invoices: rows });
});

const Body = z.object({ plan: z.literal("premium"), invitationId: z.string() });

/**
 * Checkout. The payment itself is simulated for now (no card is charged): confirming it issues the
 * invoice, which is what unlocks publishing. Swap the marked line for a real processor's confirmed
 * payment (e.g. a Stripe webhook) when one is connected.
 */
export const POST = route(async (req) => {
  const user = await requireUser();
  const { plan, invitationId } = await parseBody(req, Body);

  // Each invitation is paid for separately; it must be one of the user's own.
  const inv = await ownedInvitation(user.id, invitationId);
  if (await invitationHasPaid(inv.id)) throw new ApiError(409, "Această invitație este deja plătită. Factura ei este în „Facturile mele”.");

  // --- real payment confirmation goes here ---

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [invoice] = await db
        .insert(invoices)
        .values({ userId: user.id, invitationId: inv.id, number: await nextInvoiceNumber(), plan: PLANS[plan].name, amountCents: PLANS[plan].amountCents, currency: "RON" })
        .returning();
      return json({ invoice }, { status: 201 });
    } catch (e) {
      const code = (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;
      if (code !== "23505") throw e; // not a duplicate invoice number
    }
  }
  throw new ApiError(500, "Nu am putut emite factura. Încearcă din nou.");
});
