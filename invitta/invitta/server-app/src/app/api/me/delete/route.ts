import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { endSession, requireUser, verifyPassword } from "@/lib/auth";
import { ApiError, json, parseBody, route } from "@/lib/http";

const Body = z.object({ password: z.string().min(1).max(200) });

/**
 * Deletes the signed-in account. The password is asked again so a forgotten open session cannot wipe it.
 * Invitations, guests, tables and invoices go with the user (ON DELETE CASCADE).
 */
export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await parseBody(req, Body);
  if (!(await verifyPassword(body.password, user.passwordHash))) {
    throw new ApiError(400, "Parola este incorectă.");
  }
  await db.delete(users).where(eq(users.id, user.id));
  await endSession();
  return json({ ok: true });
});
