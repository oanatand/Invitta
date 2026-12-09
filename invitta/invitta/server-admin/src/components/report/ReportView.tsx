"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Report, ReportFilters, ReportKpiKey, ReportRowView } from "@/lib/api";
import { plural } from "@/lib/plural";
import { BarList } from "./BarList";
import { AddGuestDialog } from "./GuestDialog";
import { GuestTable } from "./GuestTable";
import { Pager } from "./Pager";
import { STATUS_LABEL } from "./palette";
import { StatusDonut } from "./StatusDonut";

/** Guests per page of the list. */
const PAGE_SIZE = 10;

// The main figure (people confirmed) closes the row, on the right edge of the page.
// Same cards, labels and order as the PDF and Excel summary (server-app SHOWN_KPIS / KPI_LABEL).
type ShownKpi = Extract<ReportKpiKey, "totalGuests" | "pending" | "yes" | "attendees">;
const KPI_ORDER: ShownKpi[] = ["totalGuests", "pending", "yes", "attendees"];
const KPI_LABEL: Record<ShownKpi, string> = {
  totalGuests: "Invitații totale",
  pending: "Invitații fără răspuns",
  yes: "Invitații confirmate",
  attendees: "Persoane confirmate",
};

const MENU_LABEL: Record<string, string> = { standard: "Standard", vegetarian: "Vegetarian", vegan: "Vegan", fara_meniu: "Fără meniu" };

/** Plain-words list of the filters that are on, for the notice above the guest list. */
function describeFilters(f: ReportFilters): string[] {
  const out: string[] = [];
  if (f.q?.trim()) out.push(`Căutare: „${f.q.trim()}”`);
  if (f.guests?.length) out.push(f.guests.length === 1 ? "1 invitat ales" : `${f.guests.length} invitați aleși`);
  f.status?.forEach((k) => out.push(STATUS_LABEL[k]));
  f.menu?.forEach((m) => out.push(MENU_LABEL[m] ?? m));
  if (f.mentions) out.push("Cu mențiuni speciale");
  if (f.plusOne) out.push("Cu însoțitori");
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

function KpiCards({ report }: { report: Report }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {KPI_ORDER.map((key) => {
        const accent = key === "attendees";
        return (
          <div key={key} className={`flex flex-col rounded-md border border-border p-5 ${accent ? "bg-noir text-ivory" : "bg-card"}`}>
            <p className={`text-xs uppercase tracking-[0.15em] ${accent ? "text-ivory/70" : "text-muted-foreground"}`}>{KPI_LABEL[key]}</p>
            <p className="mt-auto pt-3 font-serif text-4xl">{report.kpis[key]}</p>
            {accent && <p className="mt-1 text-xs text-ivory/70">inclusiv însoțitorii</p>}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The RSVP page below the header: the whole event first (cards, then charts), then the guest list
 * with its own toolbar. Filters belong to the list: they narrow the rows (and the „Datele filtrate”
 * export), never the figures above, so the overview always describes the whole event.
 */
export function ReportView({
  report,
  eventId,
  unpaid = false,
  list,
  filters = {},
  filterBar,
  onResetFilters,
}: {
  /** The whole event, unfiltered: cards and charts. */
  report: Report;
  /** The event the report belongs to; the guest list edits and deletes its entries. */
  eventId: string;
  /** The invitation is not paid yet, so the link (and the answers) are not open. */
  unpaid?: boolean;
  /** The guest list with the filters applied; `loading` while a new filter combination loads. */
  list?: { rows: ReportRowView[]; filtered: boolean; loading: boolean };
  filters?: ReportFilters;
  /** The filter controls, shown as the list's toolbar. */
  filterBar?: ReactNode;
  onResetFilters?: () => void;
}) {
  const rows = list?.rows ?? report.rows;
  const filtered = list?.filtered ?? false;
  const totalAll = report.kpis.totalGuests;

  // The page of the guest list belongs to the filters it was chosen under: other filters start at page 1.
  const filtersKey = JSON.stringify(filters);
  const [paging, setPaging] = useState({ filtersKey, page: 1 });
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  // Clamped, so deleting the last entry of the last page shows the page before it.
  const page = Math.min(paging.filtersKey === filtersKey ? paging.page : 1, pages);
  const listTop = useRef<HTMLElement>(null);
  const goTo = (next: number) => {
    setPaging({ filtersKey, page: next });
    // Pages are changed from under the table: bring its first row back into view.
    const top = listTop.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (totalAll === 0) {
    return (
      <div className="rounded-md border border-dashed border-border bg-card p-10 text-center">
        <p className="font-serif text-2xl">Niciun răspuns încă</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {unpaid
            ? "Confirmările apar aici după ce activezi invitația și trimiți linkul."
            : "Confirmările apar aici pe măsură ce invitații răspund la linkul invitației, sau când adaugi un participant manual."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {unpaid && (
            <Button asChild className="rounded-[4px]">
              <a href="/dashboard/plata">Activează invitația</a>
            </Button>
          )}
          <AddGuestDialog eventId={eventId} />
        </div>
      </div>
    );
  }

  // Tooltip: „Standard: 31 · 50%” — the portions once, then their share of all portions.
  const totalPortions = report.menus.reduce((sum, m) => sum + m.portions, 0);
  const menus = report.menus.map((m) => ({
    key: m.menu,
    label: m.label,
    value: m.portions,
    tooltip: `${(totalPortions ? Math.round((m.portions / totalPortions) * 1000) / 10 : 0).toLocaleString("ro-RO")}%`,
  }));

  return (
    <div className="space-y-6">
      <KpiCards report={report} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section title="Status RSVP">
          <StatusDonut status={report.status} total={totalAll} />
        </Section>
        <Section title="Porții pe tip de meniu">
          <BarList items={menus} label="Porții pe tip de meniu" />
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Doar participanții confirmați. Meniul unui grup se aplică tuturor membrilor; excepțiile apar în mențiunile speciale.
          </p>
        </Section>
      </div>

      <section ref={listTop} aria-labelledby="guest-list-title" className="scroll-mt-6 space-y-4 pt-4">
        {/* The list's own header: adding sits right above the column with edit and delete. */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="guest-list-title" className={SECTION_TITLE.replace("mb-5 ", "")}>
            Invitați{" "}
            <span className="ml-1 tabular-nums tracking-normal">{filtered ? `(${rows.length} din ${totalAll})` : `(${totalAll})`}</span>
          </h2>
          {/* A new entry is the first row: show page 1 so it is in sight. */}
          <AddGuestDialog eventId={eventId} onAdded={() => goTo(1)} />
        </div>
        {/* Right above the rows they narrow, so a search shows its result in view. */}
        {filterBar}
        {filtered && <FilterNotice filters={filters} shown={rows.length} total={totalAll} onReset={onResetFilters} />}
        {/* Dimmed only while a new filter combination loads — not on the 10-second background refresh. */}
        <div aria-busy={list?.loading} className={`transition-opacity ${list?.loading ? "opacity-60" : ""}`}>
          {filtered && rows.length === 0 ? (
            <div role="status" className="rounded-md border border-dashed border-border bg-card p-10 text-center">
              <p className="font-serif text-2xl">Niciun rezultat</p>
              <p className="mt-2 text-sm text-muted-foreground">Niciun invitat nu îndeplinește toate filtrele active.</p>
              {onResetFilters && (
                <Button type="button" variant="outline" onClick={onResetFilters} className="mt-6 rounded-[4px]">
                  Resetează filtrele
                </Button>
              )}
            </div>
          ) : (
            <>
              <GuestTable rows={rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} eventId={eventId} />
              <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={goTo} label="Paginile listei de invitați" />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
