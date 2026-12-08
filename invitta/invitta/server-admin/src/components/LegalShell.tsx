import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL_UPDATED } from "@/lib/company";
import { Lang } from "@/components/Lang";

/** Page frame for the legal texts: logo, title, readable column, links to the other legal pages. */
export function LegalShell({ title, intro, children, en }: { title: string; intro?: string; children: ReactNode; en?: { title: string; intro?: string; body: ReactNode } }) {
  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-serif text-xl">Invitta<span className="text-champagne"> · </span>RSVP</Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">← Înapoi la site</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-14">
        <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Ultima actualizare: {LEGAL_UPDATED}</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{en ? <Lang ro={title} en={en.title} /> : title}</h1>
        {intro && <p className="mt-5 text-base leading-relaxed text-muted-foreground">{en?.intro ? <Lang ro={intro} en={en.intro} /> : intro}</p>}
        <div className="mt-10 space-y-5 text-[15px] leading-relaxed">{en ? <Lang ro={children} en={en.body} /> : children}</div>
        <LegalLinks className="mt-16 border-t border-border pt-8" />
      </main>
    </div>
  );
}

export const LegalLinks = ({ className = "" }: { className?: string }) => (
  <nav aria-label="Informații legale" className={`flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground ${className}`}>
    <Link href="/termeni" className="hover:text-foreground">Termeni și condiții</Link>
    <Link href="/confidentialitate" className="hover:text-foreground">Politica de confidențialitate</Link>
    <Link href="/cookie-uri" className="hover:text-foreground">Cookie-uri</Link>
  </nav>
);

export const H2 = ({ children }: { children: ReactNode }) => <h2 className="pt-6 font-serif text-2xl">{children}</h2>;
export const P = ({ children }: { children: ReactNode }) => <p>{children}</p>;
export const UL = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>;
