"use client";

import Link from "next/link";
import { useState } from "react";
import { ReportFilterBar } from "@/components/report/ReportFilterBar";
import { ReportView } from "@/components/report/ReportView";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReportFilters } from "@/lib/api";
import { useReport, useReportEvents } from "@/lib/queries";
import { setActiveInvitation, useSession } from "@/lib/session";

export default function ReportPage() {
  const session = useSession();
  const { data: events = [], isPending: eventsPending } = useReportEvents();

  // The report always shows the dashboard's active invitation, so Raport, RSVP and Mese agree.
  const eventId = session?.invitation?.id ?? events[0]?.id;
  const unpaid = Boolean(session?.invitation) && session?.invitation?.id === eventId && !session?.paid;

  // Filters belong to the event they were set for: switching the active invitation (here or
  // elsewhere in the dashboard) starts from a clean slate.
  const [state, setState] = useState<{ eventId?: string; filters: ReportFilters; resets: number }>({ filters: {}, resets: 0 });
  const filters = state.eventId === eventId ? state.filters : {};
  const setFilters = (update: (prev: ReportFilters) => ReportFilters) =>
    setState((s) => ({ ...s, eventId, filters: update(s.eventId === eventId ? s.filters : {}) }));
  // Bumping `resets` remounts the filter bar so it also clears its own search box.
  const resetFilters = () => setState((s) => ({ eventId, filters: {}, resets: s.resets + 1 }));

  // Keyed by event id + filters: switching events or filters refetches everything below (AC1.3, AC9.7).
  const { data, isPending, isPlaceholderData, error } = useReport(eventId, filters);
  const eventName = data?.event.name ?? events.find((e) => e.id === eventId)?.name ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Raport RSVP</p>
          <h1 className="mt-2 font-serif text-3xl text-balance sm:text-4xl">
            {eventName || (eventsPending ? " " : "Niciun eveniment")}
          </h1>
        </div>
        {events.length > 0 && (
          <div className="w-full sm:w-72">
            <Label htmlFor="report-event" className="text-xs font-normal uppercase tracking-[0.2em] text-muted-foreground">
              Eveniment
            </Label>
            <Select value={eventId} onValueChange={setActiveInvitation}>
              <SelectTrigger id="report-event" className="mt-2 h-auto w-full rounded-[4px] bg-card px-4 py-2.5">
                <SelectValue placeholder="Alege evenimentul" />
              </SelectTrigger>
              <SelectContent>
                {events.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {unpaid && (
        <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-card p-5 sm:p-6">
          <div className="max-w-xl">
            <p className="font-serif text-xl">Invitația nu este activă încă</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Până la plată, linkul nu este publicat și invitații nu pot răspunde, așa că raportul nu primește confirmări noi.
            </p>
          </div>
          <Link
            href="/dashboard/plata"
            className="inline-flex rounded-[4px] bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90"
          >
            Activează invitația
          </Link>
        </div>
      )}

      {error ? (
        <p role="alert" className="rounded-md border border-border bg-card p-8 text-sm text-destructive">
          {error.message}
        </p>
      ) : !eventId && !eventsPending ? (
        <p className="rounded-md border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
          Nu ai încă niciun eveniment pentru care să vezi raportul.
        </p>
      ) : isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-md" />
      ) : data.event.totalGuests === 0 ? (
        <ReportView report={data.report} />
      ) : (
        <div className="space-y-6">
          <ReportFilterBar key={`${eventId}-${state.resets}`} filters={filters} guests={data.guests} onChange={setFilters} />
          {/* Dimmed only while a new filter combination loads — not on the 10-second background refresh. */}
          <div aria-busy={isPlaceholderData} className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
            <ReportView report={data.report} filtered={data.filtered} onResetFilters={resetFilters} />
          </div>
        </div>
      )}
    </div>
  );
}
