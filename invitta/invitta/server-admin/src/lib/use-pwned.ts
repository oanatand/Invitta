"use client";

import { useEffect, useState } from "react";
import { isPwnedPassword, isStrongPassword } from "@/lib/password";

/**
 * True when the password (once it meets the basic rules) is found in the public lists of leaked
 * passwords. Checked half a second after the last keystroke; a result only counts for the text it was
 * computed for, so an older answer never lingers after the password changes.
 */
export function usePwned(value: string): boolean {
  const [hit, setHit] = useState<string | null>(null);
  useEffect(() => {
    if (!isStrongPassword(value)) return;
    let live = true;
    const t = setTimeout(async () => {
      const pwned = await isPwnedPassword(value);
      if (live) setHit(pwned ? value : null);
    }, 500);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [value]);
  return value.length > 0 && hit === value;
}
