import { count, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { invoices, invitations } from "@/db/schema";

/** Plans are priced here, never taken from the client. Amounts are in bani (RON cents). */
export const PLANS = {
  premium: { name: "Premium", amountCents: 19900 },
} as const;
export type PlanId = keyof typeof PLANS;

/** A couple has paid once an invoice exists for the account. */
export async function hasPaid(userId: string): Promise<boolean> {
  const [row] = await db.select({ n: count() }).from(invoices).where(eq(invoices.userId, userId));
  return (row?.n ?? 0) > 0;
}

/** Same check, from an invitation id (used by the public pages guests open). */
export async function invitationOwnerHasPaid(invitationId: string): Promise<boolean> {
  const [row] = await db
    .select({ n: count() })
    .from(invitations)
    .innerJoin(invoices, eq(invoices.userId, invitations.userId))
    .where(eq(invitations.id, invitationId));
  return (row?.n ?? 0) > 0;
}

/** "INV-2026-00007": sequential per year. The unique constraint on `number` makes concurrent calls retry. */
export async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const [row] = await db.select({ n: count() }).from(invoices);
  return `INV-${year}-${String((row?.n ?? 0) + 1).padStart(5, "0")}`;
}
