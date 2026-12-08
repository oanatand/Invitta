"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ProfileMenu } from "@/components/SiteHeader";
import { useSessionState } from "@/lib/session";

const nav = [
  { to: "/dashboard/invitatii", label: "Invitațiile mele" },
  { to: "/dashboard", label: "Acasă" },
  { to: "/dashboard/invitatie", label: "Invitația" },
  { to: "/dashboard/rsvp", label: "RSVP" },
  { to: "/dashboard/raport", label: "Raport" },
  { to: "/dashboard/mese", label: "Mese" },
];

// Only usable once the couple has chosen an invitation.
const INVITE_ONLY: string[] = ["/dashboard/invitatie", "/dashboard/rsvp", "/dashboard/raport", "/dashboard/mese"];

function NoInviteYet() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Nicio invitație încă</p>
      <h1 className="mt-3 font-serif text-4xl">Începe prin a alege un model</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        Editarea invitației, confirmările și mesele apar după ce alegi un model din colecție.
      </p>
      <Link href="/modele" className="mt-8 inline-flex rounded-[4px] bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90">
        Alege un model
      </Link>
    </div>
  );
}

function ServerTrouble() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-serif text-3xl">Nu am putut încărca contul</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
        Nu ești deconectată. Serverul nu a răspuns corect; încearcă din nou în câteva clipe.
      </p>
      <button onClick={() => window.location.reload()} className="mt-8 inline-flex rounded-[4px] bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90">
        Reîncarcă
      </button>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading, failed } = useSessionState();
  // Only a real "not signed in" answer sends the visitor to the login page; a server hiccup must not look like a sign-out.
  useEffect(() => {
    if (!loading && !failed && !session) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, failed, session, router, pathname]);
  const hasInvite = session?.hasInvite === true;
  const visible = hasInvite ? nav : nav.filter((n) => !INVITE_ONLY.includes(n.to));
  const blocked = Boolean(session) && !hasInvite && INVITE_ONLY.includes(pathname);
  return (
    <div className="min-h-screen bg-background dash-ui">
      <header className="border-b border-border bg-ivory/80 backdrop-blur-xl sticky top-0 z-30 print:hidden">
        <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
          <Link href="/" className="font-serif text-xl">Invitta<span className="text-champagne"> · </span>RSVP</Link>
          <nav className="hidden md:flex items-center gap-8 text-sm">
            {visible.map((n) => {
              const active = pathname === n.to;
              return (
                <Link
                  key={n.to}
                  href={n.to}
                  className={`transition-colors ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {n.label}
                  {active && <span className="block mt-1 h-px w-full bg-champagne" />}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <ProfileMenu />
          </div>
        </div>
        <nav className="md:hidden flex items-center gap-1 overflow-x-auto px-6 pb-3 text-xs">
          {visible.map((n) => {
            const active = pathname === n.to;
            return (
              <Link key={n.to} href={n.to} className={`shrink-0 rounded-[4px] px-4 py-2 ${active ? "bg-noir text-ivory" : "text-muted-foreground"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
      </header>
      {hasInvite && !session?.paid && pathname !== "/dashboard/plata" && (
        <div className="border-b border-border bg-noir px-6 py-3 text-ivory print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-sm">
            <p>{(session?.invitations.length ?? 0) > 1 ? "Această invitație nu este activă încă" : "Invitația ta nu este activă încă"}: linkul pentru invitați și RSVP se deschid după plată.</p>
            <Link href="/dashboard/plata" className="rounded-[4px] border border-ivory/60 px-4 py-1.5 text-xs uppercase tracking-[0.2em] hover:bg-ivory hover:text-noir">Plătește acum</Link>
          </div>
        </div>
      )}
      <main>{failed && !session ? <ServerTrouble /> : !session ? null : blocked ? <NoInviteYet /> : children}</main>
    </div>
  );
}
