"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { api, type InvoiceRow } from "@/lib/api";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
const fmtAmount = (cents: number, currency: string) =>
  `${(cents / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency === "RON" ? "lei" : currency}`;

/** The invoice as a printable page: "Descarcă PDF" opens the print dialog, where "Save as PDF" is one click. */
export default function InvoiceView() {
  const { id } = useParams<{ id: string }>();
  const { data, error, isPending } = useQuery({
    queryKey: ["invoice", id],
    queryFn: () => api<{ invoice: InvoiceRow; customer: { name: string; email: string } }>(`/invoices/${id}`),
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 print:max-w-none print:px-0 print:py-0">
      <div className="mb-8 flex items-center justify-between print:hidden">
        <Link href="/dashboard/facturi" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          ← Facturile mele
        </Link>
        {data && <Button onClick={() => window.print()}>Descarcă PDF</Button>}
      </div>

      {isPending && <p className="text-sm text-muted-foreground">Se încarcă…</p>}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {data && (
        <article className="rounded-md border border-border bg-white p-10 text-black print:rounded-none print:border-0 print:p-0">
          <header className="flex flex-wrap items-start justify-between gap-6 border-b border-black/15 pb-8">
            <div>
              <p className="font-serif text-2xl">Invitta<span> · </span>RSVP</p>
              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-black/55">Invitații digitale de nuntă</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-[0.3em] text-black/55">Factură</p>
              <p className="mt-1 font-serif text-2xl" data-no-translate>{data.invoice.number}</p>
              <p className="mt-1 text-sm text-black/65">{fmtDate(data.invoice.issuedAt)}</p>
            </div>
          </header>

          <section className="mt-8">
            <p className="text-xs uppercase tracking-[0.25em] text-black/55">Facturat către</p>
            <p className="mt-2 font-serif text-xl">{data.customer.name}</p>
            <p className="text-sm text-black/65">{data.customer.email}</p>
          </section>

          <table className="mt-10 w-full text-sm">
            <thead>
              <tr className="border-b border-black/15 text-left text-xs uppercase tracking-[0.2em] text-black/55">
                <th className="pb-3 font-normal">Descriere</th>
                <th className="pb-3 text-right font-normal">Sumă</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-black/10">
                <td className="py-4">Invitație digitală · pachet {data.invoice.plan}</td>
                <td className="py-4 text-right">{fmtAmount(data.invoice.amountCents, data.invoice.currency)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-5 text-xs uppercase tracking-[0.25em] text-black/55">Total plătit</td>
                <td className="pt-5 text-right font-serif text-2xl">{fmtAmount(data.invoice.amountCents, data.invoice.currency)}</td>
              </tr>
            </tfoot>
          </table>

          <p className="mt-12 border-t border-black/15 pt-6 text-xs leading-relaxed text-black/55">
            Plată confirmată. Document generat în mod demonstrativ: plata a fost simulată, iar datele fiscale ale vânzătorului
            (denumire, CUI, TVA) se completează la conectarea unui procesator de plăți real.
          </p>
        </article>
      )}
    </div>
  );
}
