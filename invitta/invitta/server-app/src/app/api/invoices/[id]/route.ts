import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { invoices } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ApiError, json, route, uuid, type IdParams } from "@/lib/http";

/** One invoice of the signed-in user, with the billing name/email printed on it. */
export const GET = route<IdParams>(async (_req, { params }) => {
  const user = await requireUser();
  const id = uuid((await params).id);
  const [invoice] = await db.select().from(invoices).where(and(eq(invoices.id, id), eq(invoices.userId, user.id))).limit(1);
  if (!invoice) throw new ApiError(404, "Factura nu a fost găsită.");
  return json({ invoice, customer: { name: user.name, email: user.email } });
});
