"use client";

import { Check, ChevronDown, Search, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ReportFilters, ReportMenuBar, ReportStatusKey } from "@/lib/api";

const STATUS_OPTIONS: { value: ReportStatusKey; label: string }[] = [
  { value: "da", label: "Confirmat" },
  { value: "nu", label: "Refuzat" },
  { value: "fara_raspuns", label: "Fără răspuns" },
];
const MENU_OPTIONS: { value: ReportMenuBar; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
];

const toggle = <T,>(list: T[] | undefined, value: T): T[] =>
  list?.includes(value) ? list.filter((v) => v !== value) : [...(list ?? []), value];

/** Number of active filter groups (for the reset button). */
export const activeFilterCount = (f: ReportFilters) =>
  [f.q?.trim(), f.guests?.length, f.status?.length, f.menu?.length, f.mentions, f.plusOne].filter(Boolean).length;

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={active}
      onClick={onClick}
      className={`h-auto rounded-[4px] px-3.5 py-2 text-sm shadow-none ${
        active
          ? "border-noir bg-noir text-ivory hover:bg-noir hover:text-ivory"
          : "border-border bg-card text-muted-foreground hover:bg-card hover:text-foreground"
      }`}
    >
      {children}
    </Button>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="min-w-0">
      <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function GuestPicker({
  guests,
  selected,
  onChange,
}: {
  guests: { id: string; name: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const chosen = new Set(selected);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-auto w-full justify-between rounded-[4px] bg-card px-4 py-2.5 text-sm font-normal shadow-none sm:w-56"
        >
          <span className={selected.length ? "" : "text-muted-foreground"}>
            {selected.length ? `${selected.length} ${selected.length === 1 ? "invitat selectat" : "invitați selectați"}` : "Alege invitați"}
          </span>
          <ChevronDown className="size-4 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(20rem,calc(100vw-2rem))] p-0">
        <Command
          // cmdk's own search: case- and diacritics-insensitive like the backend.
          filter={(value, search) => (fold(value).includes(fold(search)) ? 1 : 0)}
        >
          <CommandInput placeholder="Caută în listă..." />
          <CommandList>
            <CommandEmpty>Niciun invitat găsit.</CommandEmpty>
            <CommandGroup>
              {guests.map((g) => (
                <CommandItem key={g.id} value={`${g.name} ${g.id}`} onSelect={() => onChange(toggle(selected, g.id))}>
                  <span
                    className={`flex size-4 items-center justify-center rounded-[3px] border ${
                      chosen.has(g.id) ? "border-noir bg-noir text-ivory" : "border-border"
                    }`}
                    aria-hidden
                  >
                    {chosen.has(g.id) && <Check className="size-3" />}
                  </span>
                  {g.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          {selected.length > 0 && (
            <div className="border-t border-border p-1">
              <Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => onChange([])}>
                Golește selecția
              </Button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

/** US-9: all filters in one panel, the guest list's toolbar. They narrow the list and the „Datele filtrate” export; the cards and charts above always show the whole event. */
export function ReportFilterBar({
  filters,
  guests,
  onChange,
}: {
  filters: ReportFilters;
  guests: { id: string; name: string }[];
  /** Functional update, so a delayed search never overwrites a filter changed in the meantime. */
  onChange: (update: (prev: ReportFilters) => ReportFilters) => void;
}) {
  // The search box updates immediately; the request waits until typing pauses.
  const [q, setQ] = useState(filters.q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const set = (patch: (prev: ReportFilters) => Partial<ReportFilters>) => onChange((prev) => ({ ...prev, ...patch(prev) }));
  const onSearch = (value: string) => {
    setQ(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => set(() => ({ q: value })), 250);
  };
  const reset = () => {
    clearTimeout(timer.current);
    setQ("");
    onChange(() => ({}));
  };
  const count = activeFilterCount({ ...filters, q });

  return (
    <section aria-label="Filtre" className="rounded-md border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-xs font-normal uppercase leading-normal tracking-[0.2em] text-muted-foreground">
          Filtre{count ? ` · ${count} ${count === 1 ? "activ" : "active"}` : ""}
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={reset}
          disabled={count === 0}
          className="h-auto px-2 py-1 text-sm"
        >
          <X className="size-4" /> Resetează filtrele
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Group label="Nume">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Caută după nume"
              placeholder="Caută după nume..."
              value={q}
              onChange={(e) => onSearch(e.target.value)}
              className="h-auto rounded-[4px] bg-card py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
          <div className="w-full sm:w-auto">
            <GuestPicker guests={guests} selected={filters.guests ?? []} onChange={(ids) => set(() => ({ guests: ids }))} />
          </div>
        </Group>
        <Group label="Participare">
          {STATUS_OPTIONS.map((o) => (
            <Chip key={o.value} active={!!filters.status?.includes(o.value)} onClick={() => set((p) => ({ status: toggle(p.status, o.value) }))}>
              {o.label}
            </Chip>
          ))}
        </Group>
        <Group label="Tip meniu">
          {MENU_OPTIONS.map((o) => (
            <Chip key={o.value} active={!!filters.menu?.includes(o.value)} onClick={() => set((p) => ({ menu: toggle(p.menu, o.value) }))}>
              {o.label}
            </Chip>
          ))}
        </Group>
        <Group label="Altele">
          <Chip active={!!filters.mentions} onClick={() => set((p) => ({ mentions: !p.mentions }))}>
            Cu mențiuni speciale
          </Chip>
          <Chip active={!!filters.plusOne} onClick={() => set((p) => ({ plusOne: !p.plusOne }))}>
            Cu însoțitori
          </Chip>
        </Group>
      </div>
    </section>
  );
}
