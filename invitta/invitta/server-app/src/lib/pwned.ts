import { createHash } from "node:crypto";
import { ApiError } from "@/lib/http";

export const PWNED_MESSAGE = "Această parolă apare în listele publice de parole furate. Alegeți alta.";

/**
 * Is this password in the public lists of leaked passwords (Have I Been Pwned)? Only the first five
 * characters of its SHA-1 hash leave the server (k-anonymity); the password itself never does. If the
 * service cannot be reached the check is skipped, so sign-up never breaks because of it.
 */
export async function isPwnedPassword(password: string): Promise<boolean> {
  try {
    const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
    const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return false;
    const suffix = hash.slice(5);
    return (await res.text()).split("\n").some((line) => {
      const [s, n] = line.trim().split(":");
      return s === suffix && Number(n) > 0;
    });
  } catch {
    return false;
  }
}

export async function rejectPwned(password: string): Promise<void> {
  if (await isPwnedPassword(password)) throw new ApiError(422, PWNED_MESSAGE);
}
