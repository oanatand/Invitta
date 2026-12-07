"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { api, type InvoiceRow } from "@/lib/api";
import { getDemo } from "@/lib/demos";
import { qk } from "@/lib/queries";
import { ME_KEY, useSession } from "@/lib/session";

/** The only package. The price is enforced by the server; this is what the page shows. */
const PLAN = { id: "premium", price: 199, features: ["Toate design-urile", "Aranjare la mese", "Galerie foto", "Suport prioritar"] } as const;
type PlanId = typeof PLAN.id;

export default function Payment() {
  const router = useRouter();
  const qc = useQueryClient();
  const session = useSession();

  // Already paid: nothing to buy, the invoice is in "Facturile mele".
  useEffect(() => {
    if (session?.paid) router.replace("/dashboard/invitatie");
  }, [session?.paid, router]);

  const invitationId = session?.invitation?.id ?? "";
  const modelName = session?.invitation ? getDemo(session.invitation.modelSlug).model : "";
  const several = (session?.invitations.length ?? 0) > 1;

  const pay = useMutation({
    mutationFn: (p: PlanId) => api<{ invoice: InvoiceRow }>("/invoices", { body: { plan: p, invitationId } }),
    onSuccess: async () => {
      await Promise.all([qc.invalidateQueries({ queryKey: ME_KEY }), qc.invalidateQueries({ queryKey: qk.invoices })]);
      router.push("/dashboard/invitatie?plata=ok");
    },
  });

  const chosen = PLAN;
  const plan: PlanId = PLAN.id;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Ultimul pas</p>
      <h1 className="mt-3 font-serif text-5xl">Activează invitația</h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
        {several && modelName ? <>Plătești invitația <span className="text-foreground">{modelName}</span> (fiecare invitație se plătește separat). </> : null}După plată, linkul pentru invitați și confirmările RSVP se activează, iar factura ta apare în „Facturile mele”.
      </p>

      <div className="mt-10 rounded-md border border-foreground bg-card p-8">
        <p className="font-serif text-5xl">{`${PLAN.price} lei`}</p>
        <ul className="mt-6 space-y-2 text-sm">
          {PLAN.features.map((f) => (
            <li key={f}>· {f}</li>
          ))}
        </ul>
      </div>

      <div className="mt-10 rounded-md border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total de plată</span>
          <span className="font-serif text-3xl">{`${chosen.price} lei`}</span>
        </div>
        <Alert className="mt-6">
          <AlertDescription>
            Mod demonstrativ: plata este simulată și nu se percepe nicio sumă. Factura se emite la fel ca la o plată reală.
          </AlertDescription>
        </Alert>
        {pay.error && (
          <Alert variant="destructive" className="mt-4">
            <AlertDescription>{pay.error.message}</AlertDescription>
          </Alert>
        )}
        <Button onClick={() => pay.mutate(plan)} disabled={pay.isPending || !session?.hasInvite} size="lg" className="mt-6 h-12 w-full">
          {pay.isPending ? "Se procesează…" : `Plătește ${chosen.price} lei`}
        </Button>
        {!session?.hasInvite && (
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Alege mai întâi un model. <Link href="/modele" className="underline underline-offset-4">Vezi modelele</Link>
          </p>
        )}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/dashboard/invitatie" className="underline underline-offset-4 hover:text-foreground">Plătesc mai târziu, continui editarea</Link>
      </p>
    </div>
  );
}
