"use client";

import { passwordChecks, PWNED_MESSAGE } from "@/lib/password";

/**
 * Live list of what the password still needs. It stays quiet while the field is empty (nothing to
 * correct yet), ticks each requirement as it is met, and only complains once the password is complete
 * but too easy to guess.
 */
export function PasswordChecklist({ value, pwned = false }: { value: string; pwned?: boolean }) {
  const checks = passwordChecks(value);
  return (
    <div className="space-y-1.5 text-xs">
      <ul className="space-y-1">
        {checks.map((c) => {
          const met = value.length > 0 && c.ok;
          return (
            <li key={c.key} className={`flex items-center gap-2 ${met ? "text-emerald-700" : "text-muted-foreground"}`}>
              <span aria-hidden="true" className="w-3 text-center">{met ? "✓" : "○"}</span>
              <span>{c.label}</span>
              <span className="sr-only">{met ? "(îndeplinit)" : "(neîndeplinit)"}</span>
            </li>
          );
        })}
      </ul>
      {pwned && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{PWNED_MESSAGE}</p>}
    </div>
  );
}
