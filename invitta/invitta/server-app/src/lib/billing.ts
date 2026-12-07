import { count, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { invoices } from "@/db/schema";

/** Plans are priced here, never taken from the client. Amounts are in bani (RON cents). */
export const PLANS = {
  premium: { name: "Premium", amountCents: 19900 },
} as const;
export type PlanId = keyof typeof PLANS;

/** Every invitation is paid for on its own: it is live once an invoice points at it. */
export async function paidInvitationIds(userId: string): Promise<Set<string>> {
  const rows = await db.select({ id: invoices.invitationId }).from(invoices).where(eq(invoices.userId, userId));
  return new Set(rows.flatMap((r) => (r.id ? [r.id] : [])));
}

/** Same check for one invitation (used by the public pages guests open). */
export async function invitationHasPaid(invitationId: string): Promise<boolean> {
  const [row] = await db.select({ n: count() }).from(invoices).where(eq(invoices.invitationId, invitationId));
  return (row?.n ?? 0) > 0;
}

/** "INV-2026-00007": sequential per year. The unique constraint on `number` makes concurrent calls retry. */
export async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const [row] = await db.select({ n: count() }).from(invoices);
  return `INV-${year}-${String((row?.n ?? 0) + 1).padStart(5, "0")}`;
}
