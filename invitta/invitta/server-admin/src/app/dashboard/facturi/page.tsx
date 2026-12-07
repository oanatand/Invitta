"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getDemo } from "@/lib/demos";
import { useInvoices } from "@/lib/queries";
import { useSession } from "@/lib/session";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
const fmtAmount = (cents: number, currency: string) =>
  `${(cents / 100).toLocaleString("ro-RO", { maximumFractionDigits: 2 })} ${currency === "RON" ? "lei" : currency}`;

function PaidNotice() {
  return useSearchParams().get("plata") === "ok" ? (
    <Alert className="mt-8">
      <AlertDescription>Plata a fost confirmată. Invitația ta este activă, iar factura este mai jos.</AlertDescription>
    </Alert>
  ) : null;
}

export default function Invoices() {
  const { data: invoices, isPending } = useInvoices();
  const session = useSession();
  const modelOf = (id?: string | null) => {
    const inv = session?.invitations.find((x) => x.id === id);
    return inv && session && session.invitations.length > 1 ? getDemo(inv.modelSlug).model : "";
  };
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Contul tău</p>
      <h1 className="mt-3 font-serif text-5xl">Facturile mele</h1>
      <Suspense>
        <PaidNotice />
      </Suspense>
      <div className="mt-12 border-t border-border">
        {invoices?.map((i) => (
          <div key={i.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-border py-6">
            <div>
              <p className="font-serif text-xl">{i.plan}{modelOf(i.invitationId) ? <span className="text-muted-foreground"> · {modelOf(i.invitationId)}</span> : null}</p>
              <p className="text-xs text-muted-foreground"><span data-no-translate>{i.number}</span> · {fmtDate(i.issuedAt)}</p>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-sm">{fmtAmount(i.amountCents, i.currency)}</span>
              <Button asChild variant="outline">
                <Link href={`/dashboard/facturi/${i.id}`}>Vezi factura</Link>
              </Button>
            </div>
          </div>
        ))}
        {!isPending && invoices?.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-sm text-muted-foreground">Nu ai nicio factură încă.</p>
            {session?.invitations.some((i) => i.paid !== true) && (
              <Button asChild className="mt-6">
                <Link href="/dashboard/plata">Activează invitația</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
