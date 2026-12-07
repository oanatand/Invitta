import Link from "next/link";
import type { ReactNode } from "react";

/** Same two-column frame as the login page, for the password-reset screens. */
export function AuthShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between bg-noir text-ivory p-12">
        <Link href="/" className="font-serif text-2xl">Invitta<span className="text-champagne"> · </span>RSVP</Link>
        <h2 className="font-serif text-4xl leading-tight">&quot;Cea mai elegantă modalitate de a-ți invita oaspeții.&quot;</h2>
        <p className="text-xs uppercase tracking-[0.3em] text-ivory/40">Pentru cuplurile care iubesc detaliile</p>
      </div>
      <div className="flex items-center justify-center p-8 bg-ivory">
        <div className="w-full max-w-sm">
          <Link href="/" className="md:hidden block text-center font-serif text-2xl mb-12">Invitta<span className="text-champagne"> · </span>RSVP</Link>
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
