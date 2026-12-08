"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Report, ReportKpiKey } from "@/lib/api";
import { BarList } from "./BarList";
import { GuestTable } from "./GuestTable";
import { BAR, BAR_TRACK } from "./palette";
import { StatusDonut } from "./StatusDonut";

const KPI_ORDER: ReportKpiKey[] = ["totalGuests", "invitationsSent", "responses", "yes", "attendees"];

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

function KpiCards({ report }: { report: Report }) {
  const labels = Object.fromEntries(report.funnel.map((f) => [f.key, f.label])) as Record<ReportKpiKey, string>;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {KPI_ORDER.map((key) => {
        const accent = key === "attendees";
        return (
          <div key={key} className={`rounded-md border border-border p-5 ${accent ? "bg-noir text-ivory" : "bg-card"}`}>
            <p className={`text-xs uppercase tracking-[0.15em] ${accent ? "text-ivory/70" : "text-muted-foreground"}`}>
              {labels[key]}
            </p>
            <p className="mt-3 font-serif text-4xl">{report.kpis[key]}</p>
          </div>
        );
      })}
    </div>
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
  onResetFilters,
}: {
  report: Report;
  filtered?: boolean;
  onResetFilters?: () => void;
}) {
  if (report.kpis.totalGuests === 0 && filtered) {
    return (
      <div className="space-y-6">
        <KpiCards report={report} />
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
        <p className="font-serif text-2xl">Niciun invitat încă</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Raportul se completează pe măsură ce adaugi invitați sau primești răspunsuri.
        </p>
      </div>
    );
  }

  const funnel = report.funnel.map((f) => ({
    key: f.key,
    label: f.label,
    value: f.value,
    note: f.key === "attendees" ? "inclusiv însoțitorii" : undefined,
  }));
  const menus = report.menus.map((m) => ({
    key: m.menu,
    label: m.label,
    value: m.portions,
    tooltip: m.portions === 1 ? "1 porție" : `${m.portions} porții`,
  }));

  return (
    <div className="space-y-6">
      <KpiCards report={report} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section title="Pâlnia confirmărilor">
          <BarList items={funnel} label="Pâlnia confirmărilor" />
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
