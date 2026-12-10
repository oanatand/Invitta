"use client";

import { useState } from "react";
import { ReportExport } from "@/components/report/ReportExport";
import { ReportFilterBar } from "@/components/report/ReportFilterBar";
import { ReportView } from "@/components/report/ReportView";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReportFilters } from "@/lib/api";
import { useReport, useReportEvents } from "@/lib/queries";
import { modelName } from "@/lib/collection";
import { setActiveInvitation, useSession } from "@/lib/session";

export default function ReportPage() {
  const session = useSession();
  const { data: events = [], isPending: eventsPending } = useReportEvents();

  // The report always shows the dashboard's active invitation, so RSVP and Mese agree.
  // An unpaid invitation is flagged by the dashboard's banner above every page; the report itself
  // just shows what there is (usually the empty state, since guests cannot answer yet).
  const eventId = session?.invitation?.id ?? events[0]?.id;

  // Filters belong to the event they were set for: switching the active invitation (here or
  // elsewhere in the dashboard) starts from a clean slate.
  const [state, setState] = useState<{ eventId?: string; filters: ReportFilters; resets: number }>({ filters: {}, resets: 0 });
  const filters = state.eventId === eventId ? state.filters : {};
  const setFilters = (update: (prev: ReportFilters) => ReportFilters) =>
    setState((s) => ({ ...s, eventId, filters: update(s.eventId === eventId ? s.filters : {}) }));
  // Bumping `resets` remounts the filter bar so it also clears its own search box.
  const resetFilters = () => setState((s) => ({ eventId, filters: {}, resets: s.resets + 1 }));

  // Two views of the same event: the whole event (cards and charts) and the guest list with the filters.
  // With no filter on, both are the same query, so there is a single request.
  const overview = useReport(eventId);
  const list = useReport(eventId, filters);
  const data = overview.data;
  const error = overview.error ?? list.error;
  const eventName = data?.event.name ?? events.find((e) => e.id === eventId)?.name ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">RSVP</p>
          <h1 className="mt-2 font-serif text-3xl text-balance sm:text-4xl">
            {eventName || (eventsPending ? " " : "Niciun eveniment")}
          </h1>
        </div>
        {events.length > 0 && (
          <div className="flex w-full flex-col gap-3 sm:w-96">
            <div>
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
                      {[e.name, modelName(session?.invitations.find((i) => i.id === e.id)?.modelSlug), session?.invitations.find((i) => i.id === e.id)?.paid ? "Activă" : "Neplătită"].filter(Boolean).join(" · ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {/* An end-of-task action: in the header, out of the way of the figures. Same filters as the list. */}
            {data && (
              <ReportExport
                eventId={data.event.id}
                filters={filters}
                filteredCount={list.data?.report.kpis.totalGuests ?? data.event.totalGuests}
                totalCount={data.event.totalGuests}
                disabled={data.event.totalGuests === 0}
              />
            )}
          </div>
        )}
      </div>

      {error ? (
        <p role="alert" className="rounded-md border border-border bg-card p-8 text-sm text-destructive">
          {error.message}
        </p>
      ) : !eventId && !eventsPending ? (
        <p className="rounded-md border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
          Nu ai încă niciun eveniment pentru care să vezi raportul.
        </p>
      ) : overview.isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-md" />
      ) : (
        <ReportView
          report={data.report}
          eventId={data.event.id}
          unpaid={!session?.paid}
          list={{
            rows: list.data?.report.rows ?? data.report.rows,
            filtered: list.data?.filtered ?? false,
            // Dimmed only while a new filter combination loads — not on the 10-second background refresh.
            loading: list.isPlaceholderData || list.isPending,
          }}
          filters={filters}
          filterBar={<ReportFilterBar key={`${eventId}-${state.resets}`} filters={filters} guests={data.guests} onChange={setFilters} />}
          onResetFilters={resetFilters}
        />
      )}
    </div>
  );
}
