"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "invitta.cookieNotice";

/**
 * Tells visitors, once, that the site only uses the cookies it needs to work (sign-in). Nothing else is
 * set, so there is nothing to accept or refuse: the button just closes the notice. Left out of the guests'
 * invitation pages so those stay clean.
 */
export function CookieNotice() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setOpen(window.localStorage.getItem(KEY) !== "1");
    } catch {
      setOpen(false);
    }
  }, []);

  if (!open || pathname.startsWith("/invitatie")) return null;

  const close = () => {
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {}
    setOpen(false);
  };

  return (
    <div role="region" aria-label="Informare despre cookie-uri" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-3xl rounded-md border border-border bg-card p-4 shadow-lg sm:flex sm:items-center sm:gap-6 sm:p-5">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Folosim doar cookie-uri necesare funcționării site-ului (de exemplu cel care te ține autentificat). Nu folosim cookie-uri de reclamă sau de urmărire.{" "}
        <Link href="/cookie-uri" className="text-foreground underline underline-offset-4">Află mai mult</Link>
      </p>
      <button
        type="button"
        onClick={close}
        className="mt-3 shrink-0 rounded-[4px] bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90 sm:mt-0"
      >
        Am înțeles
      </button>
    </div>
  );
}
