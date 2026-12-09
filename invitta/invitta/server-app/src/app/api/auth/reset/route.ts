import { eq } from "drizzle-orm";
import { z } from "zod";
import { strongPassword } from "@/lib/password-rule";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { hashPassword, userFromResetToken } from "@/lib/auth";
import { ApiError, json, parseBody, route } from "@/lib/http";
import { rejectPwned } from "@/lib/pwned";

const Body = z
  .object({
    token: z.string().min(10).max(2000),
    password: strongPassword,
    confirmPassword: z.string().max(200),
  })
  .refine((b) => b.password === b.confirmPassword, { message: "Parolele nu coincid.", path: ["confirmPassword"] });

export const POST = route(async (req) => {
  const body = await parseBody(req, Body);
  await rejectPwned(body.password);
  const user = await userFromResetToken(body.token);
  if (!user) throw new ApiError(400, "Linkul de resetare este invalid sau a expirat. Cere unul nou.");
  await db.update(users).set({ passwordHash: await hashPassword(body.password) }).where(eq(users.id, user.id));
  return json({ ok: true });
});
