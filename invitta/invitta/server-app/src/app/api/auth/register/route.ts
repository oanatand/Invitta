import { eq } from "drizzle-orm";
import { z } from "zod";
import { strongPassword } from "@/lib/password-rule";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { hashPassword, publicUser, startSession } from "@/lib/auth";
import { ApiError, json, parseBody, route } from "@/lib/http";
import { rejectPwned } from "@/lib/pwned";

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  password: strongPassword,
  // The terms and the privacy policy must be accepted to create an account.
  acceptTerms: z.literal(true, { error: "Trebuie să accepți Termenii și condițiile și Politica de confidențialitate." }),
});

export const POST = route(async (req) => {
  const body = await parseBody(req, Body);
  await rejectPwned(body.password);
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, body.email)).limit(1);
  if (existing) throw new ApiError(409, "Există deja un cont cu acest email.");
  const [user] = await db
    .insert(users)
    .values({ name: body.name, email: body.email, passwordHash: await hashPassword(body.password) })
    .returning();
  await startSession(user.id);
  return json({ user: publicUser(user), invitations: [] }, { status: 201 });
});
