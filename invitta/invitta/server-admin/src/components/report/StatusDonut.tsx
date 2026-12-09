"use client";

import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { Report } from "@/lib/api";
import { STATUS_COLOR, STATUS_LABEL } from "./palette";

const fmtPct = (p: number) => `${p.toLocaleString("ro-RO")}%`;

/** Da / Nu / Fără răspuns as a donut; the legend carries every count and percent (AC5.1). */
export function StatusDonut({ status, total }: { status: Report["status"]; total: number }) {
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

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative size-44 shrink-0">
        <ChartContainer config={config} className="aspect-square size-44">
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  nameKey="key"
                  formatter={(value, _name, item) => (
                    <span className="flex w-full justify-between gap-4">
                      <span>{STATUS_LABEL[item.payload.key as keyof typeof STATUS_LABEL]}</span>
                      <span className="font-medium tabular-nums">
                        {String(value)} · {fmtPct(item.payload.percent)}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Pie
              data={data}
              dataKey="count"
              nameKey="key"
              innerRadius={56}
              outerRadius={84}
              startAngle={90}
              endAngle={-270}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((s) => (
                <Cell key={s.key} fill={STATUS_COLOR[s.key]} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-medium tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">{total === 1 ? "invitat" : "invitați"}</span>
        </div>
      </div>

      <ul className="w-full space-y-3 text-sm" aria-label="Distribuția răspunsurilor">
        {status.map((s) => (
          <li key={s.key} className="flex items-center justify-between gap-4">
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
