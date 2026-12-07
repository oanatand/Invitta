"use client";

import { useQuery } from "@tanstack/react-query";
import {
  api,
  type GuestGroup,
  type InvoiceRow,
  type Invitation,
  type ReportEvent,
  type ReportFilters,
  type ReportResponse,
  type SeatingTable,
  type Stats,
} from "./api";

export const qk = {
  invitation: (id?: string) => ["invitation", id] as const,
  stats: (id?: string) => ["stats", id] as const,
  groups: (id?: string) => ["guest-groups", id] as const,
  tables: (id?: string) => ["tables", id] as const,
  invoices: ["invoices"] as const,
  reportEvents: ["report", "events"] as const,
  report: (id?: string, filters?: ReportFilters) =>
    (filters ? ["report", id, filters] : ["report", id]) as readonly unknown[],
};

/** Guests answer at any time, so the couple's RSVP numbers refresh on their own (and when the tab regains focus). */
const LIVE = { refetchInterval: 10_000, refetchOnWindowFocus: true } as const;

/** Report filters → query string (?q=…&guest=…&status=…&menu=…&mentions=1&plusOne=1). */
export function reportQuery(f: ReportFilters = {}): string {
  const p = new URLSearchParams();
  if (f.q?.trim()) p.set("q", f.q.trim());
  for (const g of f.guests ?? []) p.append("guest", g);
  for (const s of f.status ?? []) p.append("status", s);
  for (const m of f.menu ?? []) p.append("menu", m);
  if (f.mentions) p.set("mentions", "1");
  if (f.plusOne) p.set("plusOne", "1");
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Events the signed-in organizer can see a report for. */
export const useReportEvents = () =>
  useQuery({
    queryKey: qk.reportEvents,
    queryFn: async () => (await api<{ events: ReportEvent[] }>("/reports/events")).events,
  });

export const useReport = (id?: string, filters: ReportFilters = {}) =>
  useQuery({
    queryKey: qk.report(id, filters),
    queryFn: () => api<ReportResponse>(`/invitations/${id}/report${reportQuery(filters)}`),
    enabled: !!id,
    // While a new filter combination loads, keep showing the previous numbers of the same event.
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[1] === id ? prev : undefined),
    // Like stats and the RSVP list: new answers show up on their own; the active filters stay in the key.
    ...LIVE,
  });

export const useInvitation = (id?: string) =>
  useQuery({
    queryKey: qk.invitation(id),
    queryFn: async () => (await api<{ invitation: Invitation }>(`/invitations/${id}`)).invitation,
    enabled: !!id,
  });

export const useStats = (id?: string) =>
  useQuery({
    queryKey: qk.stats(id),
    queryFn: () => api<Stats>(`/invitations/${id}/stats`),
    enabled: !!id,
    ...LIVE,
  });

export const useGuestGroups = (id?: string) =>
  useQuery({
    queryKey: qk.groups(id),
    queryFn: async () => (await api<{ groups: GuestGroup[] }>(`/invitations/${id}/guest-groups`)).groups,
    enabled: !!id,
    ...LIVE,
  });

export const useTables = (id?: string) =>
  useQuery({
    queryKey: qk.tables(id),
    queryFn: async () => (await api<{ tables: SeatingTable[] }>(`/invitations/${id}/tables`)).tables,
    enabled: !!id,
  });

export const useInvoices = () =>
  useQuery({
    queryKey: qk.invoices,
    queryFn: async () => (await api<{ invoices: InvoiceRow[] }>("/invoices")).invoices,
  });

/** Whole days from today until `date` (YYYY-MM-DD), or null when unknown. */
export function daysUntil(date: unknown): number | null {
  if (typeof date !== "string" || !date) return null;
  const target = new Date(`${date.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}
