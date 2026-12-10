"use client";

import { useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { Report, ReportStatusKey } from "@/lib/api";
import { STATUS_COLOR, STATUS_LABEL } from "./palette";

const fmtPct = (p: number) => `${p.toLocaleString("ro-RO")}%`;

/**
 * Confirmat / Refuzat / Fără răspuns as a donut; the legend carries every count and percent (AC5.1).
 * No floating tooltip: hovering a segment (or its legend row) shows its figures in the donut's centre
 * and highlights the legend row, so the details never cover other text.
 */
export function StatusDonut({ status, total }: { status: Report["status"]; total: number }) {
  const [active, setActive] = useState<ReportStatusKey | null>(null);

  if (total === 0) {
    return (
      <p className="flex h-48 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
        Nu există încă răspunsuri de afișat.
      </p>
    );
  }
  const config = Object.fromEntries(
    status.map((s) => [s.key, { label: STATUS_LABEL[s.key], color: STATUS_COLOR[s.key] }]),
  ) satisfies ChartConfig;
  const data = status.filter((s) => s.count > 0);
  const shown = status.find((s) => s.key === active) ?? null;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative size-56 shrink-0" onMouseLeave={() => setActive(null)}>
        <ChartContainer config={config} className="aspect-square size-56">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="key"
              innerRadius={72}
              outerRadius={108}
              startAngle={90}
              endAngle={-270}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
              onMouseEnter={(_, i) => setActive(data[i]?.key ?? null)}
              onMouseLeave={() => setActive(null)}
            >
              {data.map((s) => (
                <Cell
                  key={s.key}
                  fill={STATUS_COLOR[s.key]}
                  fillOpacity={active && active !== s.key ? 0.35 : 1}
                  className="cursor-default outline-none transition-[fill-opacity] duration-150"
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        {/* Centre: the total, or the hovered segment's figures. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 text-center" aria-live="polite">
          {shown ? (
            <>
              <span className="text-3xl font-medium tabular-nums">{shown.count}</span>
              <span className="mt-0.5 text-sm">{STATUS_LABEL[shown.key]}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{fmtPct(shown.percent)}</span>
            </>
          ) : (
            <>
              <span className="text-3xl font-medium tabular-nums">{total}</span>
              <span className="mt-0.5 text-sm text-muted-foreground">Invitații</span>
            </>
          )}
        </div>
      </div>

      <ul className="w-full space-y-1 text-sm" aria-label="Distribuția răspunsurilor">
        {status.map((s) => (
          <li
            key={s.key}
            onMouseEnter={() => s.count > 0 && setActive(s.key)}
            onMouseLeave={() => setActive(null)}
            className={`flex items-center justify-between gap-4 rounded-md px-2 py-1.5 transition-colors ${active === s.key ? "bg-secondary" : ""}`}
          >
            <span className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: STATUS_COLOR[s.key] }} aria-hidden />
              {STATUS_LABEL[s.key]}
            </span>
            <span className="tabular-nums">
              <span className="font-medium">{s.count}</span>
              <span className="ml-2 text-muted-foreground">{fmtPct(s.percent)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
