import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { invitations, invoices } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { hasPaid, nextInvoiceNumber, PLANS } from "@/lib/billing";
import { ApiError, json, parseBody, route } from "@/lib/http";

export const GET = route(async () => {
  const user = await requireUser();
  const rows = await db.select().from(invoices).where(eq(invoices.userId, user.id)).orderBy(desc(invoices.issuedAt));
  return json({ invoices: rows });
});

const Body = z.object({ plan: z.literal("premium") });

/**
 * Checkout. The payment itself is simulated for now (no card is charged): confirming it issues the
 * invoice, which is what unlocks publishing. Swap the marked line for a real processor's confirmed
 * payment (e.g. a Stripe webhook) when one is connected.
 */
export const POST = route(async (req) => {
  const user = await requireUser();
  const { plan } = await parseBody(req, Body);

  const [inv] = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.userId, user.id)).limit(1);
  if (!inv) throw new ApiError(409, "Alege mai întâi un model de invitație.");
  if (await hasPaid(user.id)) throw new ApiError(409, "Ai plătit deja. Factura ta este în „Facturile mele”.");

  // --- real payment confirmation goes here ---

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [invoice] = await db
        .insert(invoices)
        .values({ userId: user.id, number: await nextInvoiceNumber(), plan: PLANS[plan].name, amountCents: PLANS[plan].amountCents, currency: "RON" })
        .returning();
      return json({ invoice }, { status: 201 });
    } catch (e) {
      const code = (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;
      if (code !== "23505") throw e; // not a duplicate invoice number
    }
  }
  throw new ApiError(500, "Nu am putut emite factura. Încearcă din nou.");
});
