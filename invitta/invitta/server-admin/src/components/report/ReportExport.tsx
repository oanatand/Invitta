"use client";

import { ChevronDown, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ReportFilters } from "@/lib/api";
import { reportQuery } from "@/lib/queries";
import { activeFilterCount } from "./ReportFilterBar";

type Format = "xlsx" | "pdf";
type Scope = "filtered" | "all";

const FORMAT_LABEL: Record<Format, string> = { xlsx: "Excel", pdf: "PDF" };
const guestsLabel = (n: number) => (n === 1 ? "1 invitat" : `${n} invitați`);

/** File name from Content-Disposition (the UTF-8 form first, so diacritics survive). */
function fileNameFrom(header: string | null, fallback: string): string {
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header ?? "");
  if (utf8) {
    try {
      return decodeURIComponent(utf8[1]);
    } catch {
      /* fall through */
    }
  }
  return /filename="([^"]+)"/i.exec(header ?? "")?.[1] ?? fallback;
}

async function download(eventId: string, format: Format, scope: Scope, filters: ReportFilters) {
  const params = new URLSearchParams(reportQuery(scope === "filtered" ? filters : {}).slice(1));
  params.set("format", format);
  params.set("scope", scope);
  const res = await fetch(`/api/invitations/${eventId}/report/export?${params}`, { credentials: "same-origin" });
  if (!res.ok) {
    if (res.status === 401) throw new Error("Sesiunea a expirat. Autentifică-te din nou și reîncearcă.");
    if (res.status === 404) throw new Error("Evenimentul nu a fost găsit.");
    throw new Error("Serverul nu a putut genera fișierul. Încearcă din nou.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileNameFrom(res.headers.get("content-disposition"), `raport-rsvp.${format}`);
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke later: some mobile browsers start reading the blob only after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * „Export Excel” / „Export PDF” (US-10…12). Each asks for „Datele filtrate” (the filters active in
 * Raport) or „Toate datele”; the server builds the file from the same service and filters as the
 * dashboard. Shows progress while the file is generated and a clear message when it fails.
 */
export function ReportExport({
  eventId,
  filters,
  filteredCount,
  totalCount,
  disabled = false,
}: {
  eventId: string;
  filters: ReportFilters;
  /** Guests shown with the active filters. */
  filteredCount: number;
  /** All guests of the event. */
  totalCount: number;
  /** Nothing to export yet. */
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState<Format | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasFilters = activeFilterCount(filters) > 0;

  async function run(format: Format, scope: Scope) {
    setBusy(format);
    setError(null);
    try {
      await download(eventId, format, scope, filters);
    } catch (e) {
      const reason = e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Verifică conexiunea și încearcă din nou.";
      setError(`Exportul ${FORMAT_LABEL[format]} nu a reușit. ${reason}`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {(["xlsx", "pdf"] as const).map((format) => (
          <DropdownMenu key={format}>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" disabled={busy !== null || disabled} aria-busy={busy === format} className="h-11 rounded-[4px] bg-card sm:h-10">
                {busy === format ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
                {busy === format ? "Se generează..." : `Export ${FORMAT_LABEL[format]}`}
                {busy !== format && <ChevronDown className="opacity-60" aria-hidden />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="text-xs font-normal uppercase tracking-[0.15em] text-muted-foreground">
                Export {FORMAT_LABEL[format]}
              </DropdownMenuLabel>
              <DropdownMenuItem disabled={!hasFilters} onSelect={() => run(format, "filtered")} className="flex-col items-start gap-0.5 py-2.5">
                <span>Datele filtrate</span>
                <span className="text-xs text-muted-foreground">
                  {hasFilters ? `Filtrele active · ${guestsLabel(filteredCount)}` : "Niciun filtru activ"}
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => run(format, "all")} className="flex-col items-start gap-0.5 py-2.5">
                <span>Toate datele</span>
                <span className="text-xs text-muted-foreground">Tot evenimentul · {guestsLabel(totalCount)}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {busy ? `Se generează fișierul ${FORMAT_LABEL[busy]}...` : ""}
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive sm:max-w-md sm:text-right">
          {error}
        </p>
      )}
    </div>
  );
}
