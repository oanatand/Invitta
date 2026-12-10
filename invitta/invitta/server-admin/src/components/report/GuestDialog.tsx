"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, type MenuType, type ReportRowView, type RsvpStatus } from "@/lib/api";
import { qk } from "@/lib/queries";

/** Same choices as the guest's RSVP form on the invitation, plus „Fără răspuns” for someone who has not answered yet. */
const STATUS_OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: "confirmat", label: "Confirmat" },
  { value: "refuzat", label: "Refuzat" },
  { value: "asteptare", label: "Fără răspuns" },
];
const MENU_OPTIONS: { value: MenuType; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
];
const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6];

const LABEL = "text-[11px] font-normal uppercase tracking-[0.2em] text-muted-foreground";
const FIELD = "mt-2 h-auto w-full rounded-xl border-border bg-card px-4 py-3 text-sm focus-visible:border-champagne";

type Form = { name: string; status: RsvpStatus; menu: MenuType; people: string; message: string };
const EMPTY: Form = { name: "", status: "confirmat", menu: "standard", people: "1", message: "" };

const STATUS_FROM_KEY: Record<ReportRowView["status"], RsvpStatus> = { da: "confirmat", nu: "refuzat", fara_raspuns: "asteptare" };

function formFromRow(r: ReportRowView): Form {
  return {
    name: r.name,
    status: STATUS_FROM_KEY[r.status],
    menu: r.menu ?? "standard",
    people: String(Math.max(1, r.people)),
    message: r.mentions ?? "",
  };
}

/** What the API stores for a form, with the same rules as an answer from the link: „Nu” = 0 people, no menu. */
function payload(form: Form) {
  const name = form.name.trim();
  const people = form.status === "refuzat" ? 0 : Number(form.people) || 1;
  return {
    name,
    status: form.status,
    people,
    menu: form.status === "confirmat" ? form.menu : null,
    message: form.message.trim() || null,
  };
}

/** Everything that shows guests of this event: the report, Home's figures, the guest list in Mese. */
export function useRefreshGuests(eventId: string) {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: qk.report(eventId) });
    qc.invalidateQueries({ queryKey: qk.stats(eventId) });
    qc.invalidateQueries({ queryKey: qk.groups(eventId) });
    qc.invalidateQueries({ queryKey: qk.tables(eventId) });
    qc.invalidateQueries({ queryKey: qk.reportEvents });
  };
}

function GuestFormDialog({
  title,
  submitLabel,
  initial,
  open,
  onOpenChange,
  save,
  trigger,
}: {
  title: string;
  submitLabel: string;
  initial: Form;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  save: (form: Form) => Promise<unknown>;
  trigger?: ReactNode;
}) {
  const [form, setForm] = useState(initial);
  const [nameError, setNameError] = useState(false);
  const attending = form.status === "confirmat";
  const declined = form.status === "refuzat";
  // Older entries may hold more people than the form offers; keep their number selectable.
  const peopleOptions = PEOPLE_OPTIONS.includes(Number(form.people)) ? PEOPLE_OPTIONS : [...PEOPLE_OPTIONS, Number(form.people)];

  const mutation = useMutation({ mutationFn: () => save(form), onSuccess: () => onOpenChange(false) });

  const change = (next: boolean) => {
    // Every opening starts from the entry as it is now.
    if (next) {
      setForm(initial);
      setNameError(false);
      mutation.reset();
    }
    onOpenChange(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNameError(true);
      return;
    }
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-md border-border bg-ivory">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">{title}</DialogTitle>
        </DialogHeader>

        <form id="guest-form" onSubmit={submit} className="mt-2 space-y-5" noValidate>
          <div>
            <Label htmlFor="guest-name" className={LABEL}>Nume *</Label>
            <Input
              id="guest-name"
              value={form.name}
              maxLength={160}
              aria-invalid={nameError}
              aria-describedby={nameError ? "guest-name-error" : undefined}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                if (e.target.value.trim()) setNameError(false);
              }}
              className={FIELD}
            />
            {nameError && <p id="guest-name-error" role="alert" className="mt-2 text-sm text-destructive">Scrie numele participantului.</p>}
          </div>

          <div>
            <Label htmlFor="guest-status" className={LABEL}>Status RSVP</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as RsvpStatus })}>
              <SelectTrigger id="guest-status" className={FIELD}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="guest-menu" className={LABEL}>Meniu ales</Label>
              <Select value={form.menu} onValueChange={(v) => setForm({ ...form, menu: v as MenuType })} disabled={!attending}>
                <SelectTrigger id="guest-menu" className={FIELD}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MENU_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="guest-people" className={LABEL}>Număr de persoane</Label>
              <Select value={form.people} onValueChange={(v) => setForm({ ...form, people: v })} disabled={declined}>
                <SelectTrigger id="guest-people" className={FIELD}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {peopleOptions.map((n) => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {!attending && (
            <p className="-mt-2 text-xs text-muted-foreground">
              {declined ? "Meniul și numărul de persoane contează doar pentru cei care vin." : "Meniul se alege doar pentru cei care vin."}
            </p>
          )}

          <div>
            <Label htmlFor="guest-message" className={LABEL}>Mențiuni speciale</Label>
            <Textarea
              id="guest-message"
              rows={3}
              maxLength={2000}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className={`${FIELD} min-h-[90px] resize-none`}
            />
          </div>

          {mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
        </form>

        <DialogFooter className="mt-2">
          <Button type="button" variant="outline" onClick={() => change(false)} className="rounded-[4px]">
            Anulează
          </Button>
          <Button type="submit" form="guest-form" disabled={mutation.isPending} className="rounded-[4px]">
            {mutation.isPending ? "Se salvează…" : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Adds a participant by hand. It is stored exactly like an answer from the invitation link (one guest
 * group + one seatable person per attendee), so it shows up in the list, the totals, the exports and Mese.
 */
export function AddGuestDialog({ eventId, onAdded }: { eventId: string; /** After the entry is saved. */ onAdded?: () => void }) {
  const [open, setOpen] = useState(false);
  const refresh = useRefreshGuests(eventId);
  const save = async (form: Form) => {
    const body = payload(form);
    const seats = Math.max(1, body.people);
    await api(`/invitations/${eventId}/guest-groups`, {
      body: {
        ...body,
        members: Array.from({ length: seats }, (_, i) => ({ name: i === 0 ? body.name : `${body.name} +${i}`, isPartner: i > 0 })),
      },
    });
    refresh();
    onAdded?.();
  };
  return (
    <GuestFormDialog
      title="Adaugă participant"
      submitLabel="Adaugă"
      initial={EMPTY}
      open={open}
      onOpenChange={setOpen}
      save={save}
      trigger={
        <Button size="sm" className="h-auto rounded-[4px] bg-noir px-4 py-2 text-xs font-normal text-ivory shadow-none hover:bg-noir hover:opacity-90">
          <span className="text-champagne">＋</span> Adaugă participant
        </Button>
      }
    />
  );
}

/** Edits an entry of the list, whether it came from the link or was added by hand. Opened from the table. */
export function EditGuestDialog({
  eventId,
  row,
  open,
  onOpenChange,
}: {
  eventId: string;
  row: ReportRowView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const refresh = useRefreshGuests(eventId);
  const save = async (form: Form) => {
    await api(`/guest-groups/${row.id}`, { method: "PATCH", body: payload(form) });
    refresh();
  };
  return (
    <GuestFormDialog
      title="Editează participant"
      submitLabel="Salvează"
      initial={formFromRow(row)}
      open={open}
      onOpenChange={onOpenChange}
      save={save}
    />
  );
}
