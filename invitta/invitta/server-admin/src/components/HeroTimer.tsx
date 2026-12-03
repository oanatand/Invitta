"use client";

import { useEffect, useMemo, useState } from "react";

type Data = Record<string, any>;

/** Time left until the event (date + start time), ticking every second. `null` until the client mounts. */
export function useCountdown(date?: string, time?: string) {
  const target = useMemo(() => {
    const d = date ? new Date(`${date}T${time || "00:00"}`) : null;
    return d && !isNaN(d.getTime()) ? d : null;
  }, [date, time]);

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const left = target && now ? target.getTime() - now.getTime() : null;
  const diff = Math.max(0, left ?? 0);
  return {
    hasDate: target !== null,
    ready: left !== null,
    past: left !== null && left <= 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    mins: Math.floor((diff / 60000) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The countdown shown on the cover, right under "Ne căsătorim!". Hidden when the invitation has no
 * date yet or the event has passed. Colours follow the section text, so it works on every design.
 */
export function HeroTimer({ data, className = "mt-8" }: { data: Data; className?: string }) {
  const t = useCountdown(data.date, data.time);
  if (!t.hasDate || !t.ready || t.past) return null;

  const units = [
    { v: String(t.days), l: t.days === 1 ? "Zi" : "Zile" },
    { v: pad(t.hours), l: "Ore" },
    { v: pad(t.mins), l: "Minute" },
    { v: pad(t.secs), l: "Secunde" },
  ];
  const font = data.__burgundy ? '"Playfair Display", "Bodoni Moda", serif' : undefined;
  return (
    <div
      role="timer"
      aria-label={`Mai sunt ${t.days} zile, ${t.hours} ore și ${t.mins} minute până la eveniment`}
      className={`flex items-start justify-center gap-4 sm:gap-7 [text-shadow:0_1px_14px_rgba(0,0,0,0.5)] ${className}`}
    >
      {units.map((u, i) => (
        <div key={u.l} className="flex items-start gap-4 sm:gap-7">
          <div className="min-w-[3.25rem] text-center sm:min-w-[4.5rem]">
            <div className="text-4xl font-light lining-nums tabular-nums leading-none sm:text-5xl" style={{ fontFamily: font ?? "var(--font-serif)" }}>
              {u.v}
            </div>
            <div className="mt-2 text-[10px] uppercase tracking-[0.25em] opacity-80 sm:text-[11px]">{u.l}</div>
          </div>
          {i < units.length - 1 && <span aria-hidden="true" className="mt-1 text-2xl font-light opacity-50 sm:text-3xl">:</span>}
        </div>
      ))}
    </div>
  );
}
