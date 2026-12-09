"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Report, ReportFilters, ReportKpiKey } from "@/lib/api";
import { plural } from "@/lib/plural";
import { BarList } from "./BarList";
import { GuestTable } from "./GuestTable";
import { BAR, BAR_TRACK, STATUS_LABEL } from "./palette";
import { StatusDonut } from "./StatusDonut";

// The main figure (people confirmed) comes first, the same on Home and here.
const KPI_ORDER: ReportKpiKey[] = ["attendees", "totalGuests", "responses", "yes", "invitationsSent"];
const KPI_LABEL: Record<ReportKpiKey, string> = {
  attendees: "Persoane confirmate",
  totalGuests: "Invitații (persoane sau grupuri)",
  responses: "Răspunsuri primite",
  yes: "Invitații confirmate",
  invitationsSent: "Invitații trimise",
};
const KPI_HELP: Record<ReportKpiKey, string> = {
  attendees: "Numărul de persoane care vin, inclusiv însoțitorii. Acesta e numărul pentru sală și catering.",
  totalGuests: "Toate rândurile din listă, indiferent de răspuns. Un rând poate fi o persoană sau un grup.",
  responses: "Invitațiile care au răspuns, cu „Vine” sau „Nu vine”.",
  yes: "Invitațiile (persoane sau grupuri) cu răspunsul „Vine”.",
  invitationsSent: "Linkul invitației se trimite în afara aplicației (de exemplu pe WhatsApp), deci nu putem număra câte invitații ați trimis.",
};

const MENU_LABEL: Record<string, string> = { standard: "Standard", vegetarian: "Vegetarian", vegan: "Vegan", fara_meniu: "Fără meniu" };

/** Plain-words list of the filters that are on, for the bar above the figures. */
function describeFilters(f: ReportFilters): string[] {
  const out: string[] = [];
  if (f.q?.trim()) out.push(`Căutare: „${f.q.trim()}”`);
  if (f.guests?.length) out.push(f.guests.length === 1 ? "1 invitat ales" : `${f.guests.length} invitați aleși`);
  f.status?.forEach((k) => out.push(STATUS_LABEL[k]));
  f.menu?.forEach((m) => out.push(MENU_LABEL[m] ?? m));
  if (f.mentions) out.push("Cu mențiuni speciale");
  if (f.plusOne) out.push("Vine cu +1");
  return out;
}

function FilterNotice({ filters, shown, total, onReset }: { filters: ReportFilters; shown: number; total: number; onReset?: () => void }) {
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-foreground/40 bg-card px-4 py-3 text-sm">
      <p>
        <span className="text-muted-foreground">Afișezi doar: </span>
        <span className="font-medium">{describeFilters(filters).join(" · ") || "o selecție"}</span>
        <span className="ml-2 text-muted-foreground tabular-nums">({shown} din {plural(total, "invitat", "invitați")})</span>
      </p>
      {onReset && (
        <Button type="button" variant="outline" size="sm" onClick={onReset} className="h-auto rounded-[4px] px-4 py-2 shadow-none">
          Vezi toate
        </Button>
      )}
    </div>
  );
}

/** Small-caps label; `font-sans font-normal` override the global serif style on h1–h4. */
const SECTION_TITLE = "mb-5 font-sans text-xs font-normal uppercase leading-normal tracking-[0.2em] text-muted-foreground";

function Section({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-md border border-border bg-card p-5 sm:p-6 ${className}`}>
      <h2 className={SECTION_TITLE}>{title}</h2>
      {children}
    </section>
  );
}

function KpiCards({ report, filtered, totalAll }: { report: Report; filtered: boolean; totalAll: number }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {KPI_ORDER.map((key) => {
          const accent = key === "attendees";
          const unavailable = key === "invitationsSent";
          return (
            <div
              key={key}
              className={`flex flex-col rounded-md border p-5 ${filtered ? "border-dashed border-foreground/50" : "border-border"} ${accent ? "bg-noir text-ivory" : "bg-card"}`}
            >
              <div className={`flex items-start justify-between gap-2 text-xs uppercase tracking-[0.15em] ${accent ? "text-ivory/70" : "text-muted-foreground"}`}>
                <p>
                  {KPI_LABEL[key]}
                  {filtered && <span className="mt-1 block normal-case tracking-normal">din selecție</span>}
                </p>
              </div>
              <p className="mt-auto pt-3 font-serif text-4xl">
                {unavailable ? "—" : report.kpis[key]}
                {filtered && key === "totalGuests" && <span className="ml-2 font-sans text-sm text-muted-foreground">din {totalAll}</span>}
              </p>
              {accent && <p className="mt-1 text-xs text-ivory/70">inclusiv însoțitorii</p>}
              {unavailable && <p className="mt-1 text-xs text-muted-foreground">indisponibil</p>}
            </div>
          );
        })}
      </div>
    </>
  );
}

function ResponseRate({ rate }: { rate: Report["responseRate"] }) {
  const pct = Math.min(100, rate.percent);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-serif text-4xl">{rate.percent.toLocaleString("ro-RO")}%</span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {rate.responses} din {rate.sent} {rate.sent === 1 ? "invitație trimisă" : "invitații trimise"}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Rata de răspuns"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rate.percent}
        aria-valuetext={`${rate.percent}%, ${rate.responses} din ${rate.sent}`}
        className="mt-4 h-2.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: BAR_TRACK }}
      >
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${pct}%`, backgroundColor: BAR }} />
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Linkul invitației se trimite manual, așa că „Invitații trimise” sunt deocamdată egale cu răspunsurile primite.
      </p>
    </div>
  );
}

export function ReportView({
  report,
  filtered = false,
  filters = {},
  totalAll = 0,
  onResetFilters,
  unpaid = false,
}: {
  report: Report;
  /** The invitation is not paid yet, so the link (and the answers) are not open. */
  unpaid?: boolean;
  filtered?: boolean;
  filters?: ReportFilters;
  /** All guests of the event, before any filter. */
  totalAll?: number;
  onResetFilters?: () => void;
}) {

  if (report.kpis.totalGuests === 0 && filtered) {
    return (
      <div className="space-y-6">
        <FilterNotice filters={filters} shown={report.kpis.totalGuests} total={totalAll} onReset={onResetFilters} />
        <KpiCards report={report} filtered={filtered} totalAll={totalAll} />
        <div role="status" className="rounded-md border border-dashed border-border bg-card p-10 text-center">
          <p className="font-serif text-2xl">Niciun rezultat</p>
          <p className="mt-2 text-sm text-muted-foreground">Niciun invitat nu îndeplinește toate filtrele active.</p>
          {onResetFilters && (
            <Button type="button" variant="outline" onClick={onResetFilters} className="mt-6 rounded-[4px]">
              Resetează filtrele
            </Button>
          )}
        </div>
      </div>
    );
  }
  if (report.kpis.totalGuests === 0) {
    return (
      <div className="rounded-md border border-dashed border-border bg-card p-10 text-center">
        <p className="font-serif text-2xl">Niciun răspuns încă</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {unpaid
            ? "Confirmările apar aici după ce activezi invitația și trimiți linkul."
            : "Confirmările apar aici pe măsură ce invitații răspund la linkul invitației."}
        </p>
        {unpaid && (
          <Button asChild className="mt-6 rounded-[4px]">
            <a href="/dashboard/plata">Activează invitația</a>
          </Button>
        )}
      </div>
    );
  }

  // Counted in invitations only (not people), every bar relative to the total. "Sent" is left out: the
  // link goes out of the app, so we cannot count it. The number of people is shown under the funnel.
  const funnel = report.funnel
    .filter((f) => f.key !== "attendees" && f.key !== "invitationsSent")
    .map((f) => ({ key: f.key, label: KPI_LABEL[f.key], value: f.value }));
  const menus = report.menus.map((m) => ({
    key: m.menu,
    label: m.label,
    value: m.portions,
    tooltip: m.portions === 1 ? "1 porție" : `${m.portions} porții`,
  }));

  return (
    <div className="space-y-6">
      {filtered && <FilterNotice filters={filters} shown={report.kpis.totalGuests} total={totalAll} onReset={onResetFilters} />}
      <KpiCards report={report} filtered={filtered} totalAll={totalAll} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section title="Pâlnia confirmărilor">
          <BarList items={funnel} label="Pâlnia confirmărilor" maxValue={report.kpis.totalGuests} />
          <p className="mt-5 text-sm">
            = <span className="font-medium tabular-nums">{plural(report.kpis.attendees, "persoană", "persoane")}</span> confirmate{" "}
            <span className="text-xs text-muted-foreground">(inclusiv însoțitorii)</span>
          </p>
        </Section>
        <Section title="Status RSVP">
          <StatusDonut status={report.status} total={report.kpis.totalGuests} />
        </Section>
        <Section title="Porții pe tip de meniu">
          <BarList items={menus} label="Porții pe tip de meniu" />
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Doar participanții confirmați. Meniul unui grup se aplică tuturor membrilor; excepțiile apar în mențiunile speciale.
          </p>
        </Section>
        <Section title="Rata de răspuns">
          <ResponseRate rate={report.responseRate} />
        </Section>
      </div>
      <div>
        <h2 className={SECTION_TITLE}>Invitați</h2>
        <GuestTable rows={report.rows} />
      </div>
    </div>
  );
}
