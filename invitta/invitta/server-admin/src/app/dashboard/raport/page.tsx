"use client";

import { useState } from "react";
import { ReportFilterBar } from "@/components/report/ReportFilterBar";
import { ReportView } from "@/components/report/ReportView";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReportFilters } from "@/lib/api";
import { useReport, useReportEvents } from "@/lib/queries";
import { useSession } from "@/lib/session";

export default function ReportPage() {
  const session = useSession();
  const { data: events = [], isPending: eventsPending } = useReportEvents();
  const [picked, setPicked] = useState<string>();
  const [filters, setFilters] = useState<ReportFilters>({});
  // Bumped on an external reset so the filter bar also clears its own search box.
  const [resetCount, setResetCount] = useState(0);
  const resetFilters = () => {
    setFilters({});
    setResetCount((n) => n + 1);
  };

  // Default: the invitation the rest of the dashboard works on, else the newest event.
  const fallback = events.find((e) => e.id === session?.invitation?.id)?.id ?? events[0]?.id;
  const eventId = picked && events.some((e) => e.id === picked) ? picked : fallback;
  // Keyed by event id + filters: switching events or filters refetches everything below (AC1.3, AC9.7).
  const { data, isPending, isFetching, error } = useReport(eventId, filters);
  const eventName = data?.event.name ?? events.find((e) => e.id === eventId)?.name ?? "";

  const pickEvent = (id: string) => {
    setPicked(id);
    setFilters({}); // filters (e.g. selected guests) belong to the previous event
  };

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
            <Select value={eventId} onValueChange={pickEvent}>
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
          <ReportFilterBar key={`${eventId}-${resetCount}`} filters={filters} guests={data.guests} onChange={setFilters} />
          <div aria-busy={isFetching} className={`transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            <ReportView report={data.report} filtered={data.filtered} onResetFilters={resetFilters} />
          </div>
        </div>
      )}
    </div>
  );
}
