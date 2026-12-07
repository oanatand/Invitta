import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "@/db/client";
import { users, type User } from "@/db/schema";
import { ApiError } from "./http";

export const SESSION_COOKIE = "invitta_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET must be set (min 16 chars)");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 10);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function startSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Returns the signed-in user or null (invalid/expired cookie, deleted user). */
export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  let sub: string | undefined;
  try {
    sub = (await jwtVerify(token, secret())).payload.sub;
  } catch {
    return null; // bad or expired cookie: simply not signed in
  }
  if (!sub) return null;
  // A database problem must not look like "signed out" (it used to log people out on any hiccup): let it surface as a server error.
  const [user] = await db.select().from(users).where(eq(users.id, sub)).limit(1);
  return user ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Not authenticated");
  return user;
}

export const publicUser = (u: User) => ({ id: u.id, email: u.email, name: u.name, phone: u.phone });

/* ---------- Password reset ----------
 * Stateless: a signed token (1 hour) carrying the user id and a fingerprint of the current password
 * hash. Once the password changes the fingerprint no longer matches, so a link works exactly once
 * and needs no extra table or migration.
 */
const RESET_TTL = "1h";
const fingerprint = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

export async function createResetToken(user: Pick<User, "id" | "passwordHash">): Promise<string> {
  return new SignJWT({ purpose: "reset", fp: fingerprint(user.passwordHash) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(RESET_TTL)
    .sign(secret());
}

/** The user the token was issued for, or null when it is invalid, expired or already used. */
export async function userFromResetToken(token: string): Promise<User | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (payload.purpose !== "reset" || !payload.sub) return null;
    const [user] = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
    if (!user || payload.fp !== fingerprint(user.passwordHash)) return null;
    return user;
  } catch {
    return null;
  }
}
