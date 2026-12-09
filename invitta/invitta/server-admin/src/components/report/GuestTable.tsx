import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ReportRowView } from "@/lib/api";
import { STATUS_COLOR, STATUS_LABEL } from "./palette";

const head = "h-auto px-4 py-3 text-left font-normal sm:px-6";
const cell = "px-4 py-4 align-top sm:px-6";

/**
 * Guest list (AC8.1). On narrow screens it scrolls horizontally with the name column pinned, and
 * special mentions wrap so they are always shown in full.
 */
export function GuestTable({ rows }: { rows: ReportRowView[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border bg-card">
      <Table className="min-w-[720px] text-sm">
        <TableHeader className="bg-secondary text-xs uppercase tracking-[0.15em] text-muted-foreground">
          <TableRow className="hover:bg-transparent">
            <TableHead className={`${head} sticky left-0 z-10 bg-secondary`}>Nume</TableHead>
            <TableHead className={head}>Status RSVP</TableHead>
            <TableHead className={head}>Meniu ales</TableHead>
            <TableHead className={`${head} whitespace-nowrap`}>Persoane</TableHead>
            <TableHead className={head}>Mențiuni speciale</TableHead>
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
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
