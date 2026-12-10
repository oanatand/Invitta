"use client";

import { useMutation } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, type ReportRowView } from "@/lib/api";
import { EditGuestDialog, useRefreshGuests } from "./GuestDialog";
import { STATUS_COLOR, STATUS_LABEL } from "./palette";

const head = "h-auto px-4 py-3 text-left font-normal sm:px-6";
const cell = "px-4 py-4 align-top sm:px-6";

/**
 * Guest list (AC8.1). On narrow screens it scrolls horizontally with the name column pinned, and
 * special mentions wrap so they are always shown in full. Each row can be edited or deleted.
 */
export function GuestTable({ rows, eventId }: { rows: ReportRowView[]; eventId: string }) {
  const [editing, setEditing] = useState<ReportRowView | null>(null);
  const [deleting, setDeleting] = useState<ReportRowView | null>(null);
  const refresh = useRefreshGuests(eventId);

  const remove = useMutation({
    mutationFn: (id: string) => api(`/guest-groups/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      refresh();
      setDeleting(null);
    },
  });

  return (
    <>
      <div className="overflow-x-auto rounded-md border border-border bg-card">
        <Table className="min-w-[800px] text-sm">
          <TableHeader className="bg-secondary text-xs uppercase tracking-[0.15em] text-muted-foreground">
            <TableRow className="hover:bg-transparent">
              <TableHead className={`${head} sticky left-0 z-10 bg-secondary`}>Nume</TableHead>
              <TableHead className={head}>Status RSVP</TableHead>
              <TableHead className={head}>Meniu ales</TableHead>
              <TableHead className={`${head} whitespace-nowrap`}>Persoane</TableHead>
              <TableHead className={head}>Mențiuni speciale</TableHead>
              <TableHead className={`${head} text-right`}>
                <span className="sr-only">Acțiuni</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} className="border-t border-border hover:bg-secondary/30">
                <TableCell className={`${cell} sticky left-0 z-10 min-w-[9rem] bg-card font-serif text-base`}>{r.name}</TableCell>
                <TableCell className={`${cell} whitespace-nowrap`}>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2 rounded-full" style={{ backgroundColor: STATUS_COLOR[r.status] }} aria-hidden />
                    {STATUS_LABEL[r.status]}
                  </span>
                </TableCell>
                <TableCell className={`${cell} text-muted-foreground`}>{r.menuLabel ?? "—"}</TableCell>
                <TableCell className={`${cell} tabular-nums`}>{r.attendees ?? "—"}</TableCell>
                <TableCell className={`${cell} min-w-[16rem] whitespace-pre-wrap break-words text-muted-foreground`}>
                  {r.mentions ?? "—"}
                </TableCell>
                <TableCell className="whitespace-nowrap px-2 py-3 text-right align-top sm:px-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditing(r)}
                    aria-label={`Editează ${r.name}`}
                    title="Editează"
                    className="size-9 text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      remove.reset();
                      setDeleting(r);
                    }}
                    aria-label={`Șterge ${r.name}`}
                    title="Șterge"
                    className="size-9 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Keyed by row, so the form always opens with that entry's current values. */}
      {editing && (
        <EditGuestDialog key={editing.id} eventId={eventId} row={editing} open onOpenChange={(o) => !o && setEditing(null)} />
      )}

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && !remove.isPending && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ștergi pe {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Rândul dispare din listă și din totaluri, iar persoanele lui sunt scoase de la mese. Nu se poate anula.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {remove.error && <p role="alert" className="text-sm text-destructive">{remove.error.message}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Anulează</AlertDialogCancel>
            {/* A plain button, not AlertDialogAction: that one closes the dialog before the request ends. */}
            <Button
              type="button"
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => deleting && remove.mutate(deleting.id)}
            >
              {remove.isPending ? "Se șterge…" : "Șterge"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
