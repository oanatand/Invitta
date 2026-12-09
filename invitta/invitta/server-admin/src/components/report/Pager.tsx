"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Page numbers to show: always the first and last, the current one with its neighbours, „…” for gaps. */
export function pageItems(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = new Set([1, pages, page - 1, page, page + 1]);
  // Near either end, show a few more so the row keeps the same width.
  if (page <= 3) [2, 3, 4].forEach((n) => keep.add(n));
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((n) => keep.add(n));
  const nums = [...keep].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

const nav = "h-9 rounded-[4px] px-3 text-xs font-normal shadow-none";

/** Pages of a list: „1–10 din 37” on the left, previous / numbers / next on the right. */
export function Pager({
  page,
  pageSize,
  total,
  onPage,
  label,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
  /** What the pages are of, for screen readers. */
  label: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm">
      <p className="text-muted-foreground tabular-nums" aria-live="polite">
        {from}–{to} din {total}
      </p>
      {pages > 1 && (
        <nav aria-label={label} className="flex flex-wrap items-center gap-1">
          <Button type="button" variant="outline" size="sm" className={nav} disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Pagina anterioară">
            <ChevronLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Anterior</span>
          </Button>
          {pageItems(page, pages).map((n, i) =>
            n === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden>
                …
              </span>
            ) : (
              <Button
                key={n}
                type="button"
                variant={n === page ? "default" : "ghost"}
                size="sm"
                className={`${nav} min-w-9 tabular-nums ${n === page ? "bg-noir text-ivory hover:bg-noir" : ""}`}
                aria-label={`Pagina ${n}`}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onPage(n)}
              >
                {n}
              </Button>
            ),
          )}
          <Button type="button" variant="outline" size="sm" className={nav} disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Pagina următoare">
            <span className="hidden sm:inline">Următor</span>
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </nav>
      )}
    </div>
  );
}
