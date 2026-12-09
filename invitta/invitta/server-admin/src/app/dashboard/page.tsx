"use client";

import Link from "next/link";
import { daysUntil, useInvitation, useStats } from "@/lib/queries";
import { longDate } from "@/lib/dates";
import { plural } from "@/lib/plural";
import { useSession } from "@/lib/session";

function ActionLink({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-md border border-border bg-card p-8 transition-all hover:border-champagne hover:soft-shadow"
    >
      <div>
        <h3 className="font-serif text-2xl">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
      </div>
      <span className="text-champagne text-2xl group-hover:translate-x-1 transition-transform">→</span>
    </Link>
  );
}

export default function DashboardHome() {
  const session = useSession();
  const hasInvite = session?.hasInvite === true;
  const invitationId = session?.invitation?.id;
  const { data: invitation } = useInvitation(invitationId);
  const { data: stats } = useStats(invitationId);

  // "Ioana si Mihai" / "Ioana & Mihai" → both names; a single name → just that one.
  const names = session?.name.split(/\s*(?:&|\bși\b|\bsi\b)\s*/i).map((n) => n.trim()).filter(Boolean) ?? [];
  const greeting =
    names.length > 1 ? `Bine ați venit, ${names.slice(0, -1).join(", ")} și ${names.at(-1)}` : names[0] ? `Bine ai venit, ${names[0].split(/\s+/)[0]}` : "Bine ai venit";
  const days = daysUntil(invitation?.content.date);
  const eventDate = longDate(invitation?.content.date);
  const deadline = typeof invitation?.content.rsvpDeadline === "string" ? invitation.content.rsvpDeadline : "";
  const daysToDeadline = daysUntil(deadline);
  const hasAnswers = (stats?.totalGuests ?? 0) > 0;
  let message = "Încă nu ai o invitație. Alege un model pentru a începe.";
  if (hasInvite) {
    if (days !== null && days < 0) message = `Nunta a avut loc pe ${eventDate}. Felicitări!`;
    else if (!session?.paid) message = "Activează invitația ca să poți trimite linkul și să primești confirmările.";
    else if (!hasAnswers) message = "Trimite linkul invitației ca să primești primele confirmări.";
    else if (daysToDeadline !== null && daysToDeadline >= 0)
      message = daysToDeadline === 0 ? "Astăzi e ultima zi pentru confirmări." : `Mai sunt ${plural(daysToDeadline, "zi", "zile")} până la termenul de confirmare.`;
    else message = "Iată o privire calmă asupra confirmărilor și a organizării.";
  }
  const dateLabel = typeof invitation?.content.dateLabel === "string" ? invitation.content.dateLabel : "";
  const tiles = [
    { label: "Persoane confirmate", note: "inclusiv însoțitorii", value: stats?.attendees ?? 0, accent: true },
    { label: "Invitații (persoane sau grupuri)", value: stats?.totalGuests ?? 0 },
    { label: "Nu vin", value: stats?.no ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      {hasInvite && dateLabel && (
        <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">
          {dateLabel}
          {days !== null && days >= 0 ? ` · ${days} zile rămase` : ""}
        </p>
      )}
      <h1 className="mt-3 font-serif text-5xl text-balance">{greeting}</h1>
      <p className="mt-4 text-muted-foreground max-w-lg">{message}</p>

      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
        {tiles.map((s) => (
          <div key={s.label} className={`rounded-md border border-border p-6 ${s.accent ? "bg-noir text-ivory" : "bg-card"}`}>
            <p className={`text-xs uppercase tracking-[0.2em] ${s.accent ? "text-ivory/60" : "text-muted-foreground"}`}>{s.label}</p>
            <p className="mt-4 font-serif text-5xl">{s.value}</p>
            {s.note && <p className="mt-1 text-xs text-ivory/60">{s.note}</p>}
          </div>
        ))}
      </div>

      <div className="my-16 gold-divider" />

      {hasInvite && session?.invitation ? (
        <>
          <h2 className="font-serif text-2xl">Ce vrei să faci astăzi?</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <ActionLink href="/dashboard/invitatie" title="Editează invitația" desc="Personalizează design-ul și conținutul" />
            <ActionLink href="/dashboard/rsvp" title="Vezi RSVP-uri" desc="Confirmările și mesajele invitaților" />
            <ActionLink href="/dashboard/mese" title="Aranjează mesele" desc="Drag & drop pentru așezarea perfectă" />
            <Link
              href={`/invitatie/${session.invitation.slug}`}
              className="group flex items-center justify-between rounded-md border border-border bg-card p-8 transition-all hover:border-champagne hover:soft-shadow"
            >
              <div>
                <h3 className="font-serif text-2xl">Distribuie invitația</h3>
                <p className="mt-2 text-sm text-muted-foreground">Linkul tău: invitta.ro/{session.invitation.slug}</p>
              </div>
              <span className="text-champagne text-2xl group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </>
      ) : (
        <div className="rounded-md border border-dashed border-border bg-card p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Primul pas</p>
          <h2 className="mt-3 font-serif text-2xl">Alege modelul invitației</h2>
          <p className="mt-2 text-sm text-muted-foreground">Deschide colecția, vezi demo-urile și alege modelul care vi se potrivește.</p>
          <Link href="/modele" className="mt-6 inline-flex rounded-[4px] bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90">Alege un model</Link>
        </div>
      )}
    </div>
  );
}
