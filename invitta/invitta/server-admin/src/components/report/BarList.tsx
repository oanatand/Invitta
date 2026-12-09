"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { BAR } from "./palette";

export type BarItem = { key: string; label: string; value: number; note?: string; tooltip?: string };

/**
 * Horizontal bars, one row per item: name and figure on top, the bar beneath (so it stays readable
 * at phone width). Lengths are relative to the largest value, so a later stage that is larger than
 * the previous one (companions in the funnel) simply draws longer. A zero draws nothing.
 */
export function BarList({ items, label, maxValue }: { items: BarItem[]; label: string; /** Value that fills the whole bar (default: the largest item). */ maxValue?: number }) {
  const max = Math.max(1, maxValue ?? 0, ...(maxValue ? [] : items.map((i) => i.value)));
  return (
    <TooltipProvider delayDuration={100}>
      <ol aria-label={label} className="space-y-4">
        {items.map((item) => (
          <li key={item.key}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="min-w-0">
                {item.label}
                {item.note && <span className="ml-2 text-xs text-muted-foreground">{item.note}</span>}
              </span>
              <span className="font-medium tabular-nums">{item.value}</span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                {/* Hit target is the full row height, larger than the 10px mark. */}
                <div className="mt-1.5 flex h-4 items-center" aria-hidden>
                  <div
                    className="h-2.5 rounded-r-[4px] transition-[width] duration-300"
                    style={{ width: `${(item.value / max) * 100}%`, backgroundColor: BAR }}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                {item.label}: <span className="font-medium tabular-nums">{item.value}</span>
                {item.tooltip ? ` · ${item.tooltip}` : ""}
              </TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ol>
    </TooltipProvider>
  );
}
