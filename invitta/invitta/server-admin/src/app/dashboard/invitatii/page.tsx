"use client";

import { plural } from "@/lib/plural";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, type InvitationSummary, type MeResponse } from "@/lib/api";
import { getDemo } from "@/lib/demos";
import { useInvitation, useStats } from "@/lib/queries";
import { ME_KEY, setActiveInvitation, useSession } from "@/lib/session";

/** One invitation of the couple: its own design, link, RSVP count and payment. */
function InvitationCard({ inv, active, index, total }: { inv: InvitationSummary; active: boolean; index: number; total: number }) {
  const router = useRouter();
  const session = useSession();
  const { data: invitation } = useInvitation(inv.id);
  const { data: stats } = useStats(inv.id);
  const c = invitation?.content ?? {};
  const couple = [c.brideFirst, c.groomFirst].filter(Boolean).join(" & ") || session?.name || "";
  const paid = inv.paid === true;
  const qc = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const remove = useMutation({
    mutationFn: () => api(`/invitations/${inv.id}`, { method: "DELETE" }),
    onSuccess: () => {
      // It is gone on the server: take it off the list right away and close the window, then refresh in the background.
      qc.removeQueries({ queryKey: ["invitation", inv.id] });
      qc.setQueryData<MeResponse>(ME_KEY, (me) => (me ? { ...me, invitations: me.invitations.filter((i) => i.id !== inv.id) } : me));
      setConfirmOpen(false);
      void qc.invalidateQueries({ queryKey: ME_KEY });
    },
  });

  // Every action works on this invitation: make it the active one, then go there.
  const go = (to: string) => () => {
    setActiveInvitation(inv.id);
    router.push(to);
  };

  return (
    <Card className={`shadow-none ${active && total > 1 ? "border-foreground" : ""}`}>
      <CardContent className="p-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {total > 1 && <span>Invitația {index + 1}</span>}
          <span>{getDemo(inv.modelSlug).model}</span>
          {typeof c.dateLabel === "string" && c.dateLabel && <span>{c.dateLabel}</span>}
        </div>
        <h2 className="mt-3 font-serif text-3xl">{couple}</h2>
        <p className="mt-3">
          <span
            className={`inline-block rounded-[4px] px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] ${
              paid ? "bg-noir text-ivory" : "border border-border text-muted-foreground"
            }`}
          >
            {paid ? "Activă · plătită" : "Neplătită · nepublicată"}
          </span>
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {paid ? `invitta.ro/${inv.slug} · ` : ""}
          {plural(stats?.yes ?? 0, "invitație confirmată", "invitații confirmate")}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={go("/dashboard/invitatie")}>Editează invitația</Button>
          {paid ? (
            <Button asChild variant="outline"><Link href={`/invitatie/${inv.slug}`}>Vezi invitația</Link></Button>
          ) : (
            <Button variant="outline" onClick={go("/dashboard/plata")}>Plătește 199 lei</Button>
          )}
          <Button variant="outline" onClick={go("/dashboard/rsvp")}>Vezi RSVP-uri</Button>
          <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirmOpen(true)}>Șterge</Button>
        </div>
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Ștergi invitația {couple}?</AlertDialogTitle>
              <AlertDialogDescription>
                Se șterg invitația, lista de invitați, confirmările și aranjarea la mese. Acțiunea nu poate fi anulată.
                {paid && " Linkul trimis invitaților nu va mai funcționa, iar plata făcută nu se returnează (factura rămâne în „Facturile mele”)."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {remove.error && <p className="text-sm text-destructive">{remove.error.message}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel>Renunț</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                disabled={remove.isPending}
                onClick={(e) => { e.preventDefault(); remove.mutate(); }}
              >
                {remove.isPending ? "Se șterge…" : "Da, șterge"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

export default function MyInvites() {
  const session = useSession();
  const list = session?.invitations ?? [];
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Contul tău</p>
      <h1 className="mt-3 font-serif text-5xl">Invitațiile mele</h1>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {list.length === 0 ? (
          <Card className="shadow-none">
            <CardContent className="p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Nicio invitație încă</p>
              <h2 className="mt-3 font-serif text-3xl">Începe prima ta invitație</h2>
              <p className="mt-2 text-sm text-muted-foreground">Alege un model din colecție și personalizează-l.</p>
              <div className="mt-8"><Button asChild><Link href="/modele">Alege un model</Link></Button></div>
            </CardContent>
          </Card>
        ) : (
          list.map((inv, i) => (
            <InvitationCard key={inv.id} inv={inv} active={inv.id === session?.invitation?.id} index={i} total={list.length} />
          ))
        )}
        {list.length > 0 && (
          <Link href="/modele" className="flex min-h-[220px] flex-col items-center justify-center rounded-md border border-dashed border-border p-8 text-center hover:bg-muted">
            <span className="font-serif text-4xl">+</span>
            <span className="mt-2 text-sm">Invitație nouă</span>
            <span className="mt-1 text-xs text-muted-foreground">Fiecare invitație se plătește separat</span>
          </Link>
        )}
      </div>
    </div>
  );
}
