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

const KEYFRAMES = `
@keyframes ht-in{from{opacity:0;transform:translateY(18px) scale(.94)}to{opacity:1;transform:none}}
@keyframes ht-tick{from{opacity:0;transform:translateY(-38%) rotateX(55deg)}to{opacity:1;transform:none}}
@keyframes ht-glow{0%,100%{opacity:.35}50%{opacity:.8}}
@keyframes ht-beat{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
@media (prefers-reduced-motion:reduce){.ht-anim{animation:none!important}}
`;

const glass = {
  background: "linear-gradient(160deg, color-mix(in srgb, currentColor 14%, transparent), color-mix(in srgb, currentColor 4%, transparent))",
  border: "1px solid color-mix(in srgb, currentColor 28%, transparent)",
  boxShadow: "0 12px 40px -12px rgba(0,0,0,.45), inset 0 1px 0 color-mix(in srgb, currentColor 30%, transparent)",
  WebkitBackdropFilter: "blur(10px)",
  backdropFilter: "blur(10px)",
} as const;

/** One digit group: the number re-mounts on every change so the new value drops in like a flipped card. */
function Tile({ value, label, ring, delay }: { value: string; label: string; ring?: number; delay: number }) {
  const R = 46;
  const C = 2 * Math.PI * R;
  return (
    <div
      className="ht-anim relative flex h-[5.4rem] w-[4.2rem] flex-col items-center justify-center overflow-hidden rounded-2xl sm:h-[7.4rem] sm:w-[6.4rem]"
      style={{ ...glass, animation: `ht-in .8s cubic-bezier(.2,.8,.2,1) ${delay}ms both` }}
    >
      {ring !== undefined && (
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-x-0 top-[6%] mx-auto h-[66%] w-[66%] -rotate-90 opacity-60">
          <circle cx="50" cy="50" r={R} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="1.5" />
          <circle
            cx="50" cy="50" r={R} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - ring)} style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
      )}
      <span
        key={value}
        className="ht-anim relative text-[2.1rem] font-light lining-nums tabular-nums leading-none sm:text-[3.4rem]"
        style={{ fontFamily: "var(--ht-font)", animation: "ht-tick .45s cubic-bezier(.2,.8,.2,1) both", perspective: 400 }}
      >
        {value}
      </span>
      <span className="relative mt-2 text-[8px] uppercase tracking-[0.28em] opacity-80 sm:mt-3 sm:text-[10px]">{label}</span>
    </div>
  );
}

/**
 * The countdown shown on the cover, right under "Ne căsătorim!": glass tiles whose digits flip on every tick,
 * a ring that fills with the seconds and a beating heart. Hidden when the invitation has no date yet or the
 * event has passed. Colours follow the section text (currentColor), so it works on every design.
 */
export function HeroTimer({ data, className = "mt-8" }: { data: Data; className?: string }) {
  const t = useCountdown(data.date, data.time);
  if (!t.hasDate || !t.ready || t.past) return null;

  const font = data.__burgundy ? '"Playfair Display", "Bodoni Moda", serif' : "var(--font-serif)";
  return (
    <div
      role="timer"
      aria-label={`Mai sunt ${t.days} zile, ${t.hours} ore și ${t.mins} minute până la eveniment`}
      className={`flex flex-col items-center [text-shadow:0_1px_14px_rgba(0,0,0,0.35)] ${className}`}
      style={{ ["--ht-font" as string]: font }}
    >
      <style>{KEYFRAMES}</style>
      <div className="ht-anim mb-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] opacity-90 sm:text-[11px]" style={{ animation: "ht-in .8s ease both" }}>
        <span className="h-px w-8 bg-current opacity-50 sm:w-12" />
        Până la ziua cea mare
        <span className="h-px w-8 bg-current opacity-50 sm:w-12" />
      </div>
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        <Tile value={String(t.days)} label={t.days === 1 ? "Zi" : "Zile"} delay={0} />
        <Tile value={pad(t.hours)} label="Ore" delay={120} />
        <Tile value={pad(t.mins)} label="Minute" delay={240} />
        <Tile value={pad(t.secs)} label="Secunde" ring={t.secs / 60} delay={360} />
      </div>
      <span aria-hidden="true" className="ht-anim mt-5 text-lg" style={{ animation: "ht-beat 1.6s ease-in-out infinite, ht-glow 3.2s ease-in-out infinite" }}>♥</span>
    </div>
  );
}
