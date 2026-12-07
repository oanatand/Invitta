import { endSession, startSession } from "@/lib/auth";

/**
 * In-memory replacement for `next/headers` so the real auth code (JWT in a cookie) runs in tests:
 *
 *   vi.mock("next/headers", async () => (await import("./helpers/session")).nextHeaders);
 */
const jar = new Map<string, string>();
const cookieStore = {
  get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
  set: (name: string, value: string) => void jar.set(name, value),
  delete: (name: string) => void jar.delete(name),
};
export const nextHeaders = { cookies: async () => cookieStore };

export const signInAs = (userId: string) => startSession(userId);
export const signOut = () => endSession();

/** Calls a route handler with `{ params: { id } }`. */
export const callWithId = (
  handler: (req: Request, ctx: { params: Promise<{ id: string }> }) => Promise<Response>,
  id: string,
  path = "/",
) => handler(new Request(`http://test${path}`), { params: Promise.resolve({ id }) });
