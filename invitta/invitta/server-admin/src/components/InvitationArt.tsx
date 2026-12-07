import type { IconKey } from "@/lib/invitation-content";

/* Line-art illustrations, drawn in `currentColor` so the surrounding text colour controls them. */

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Illustration({ icon, className }: { icon: IconKey; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" {...STROKE}>
      {ART[icon] ?? ART.clock}
    </svg>
  );
}

const ART: Record<IconKey, React.ReactNode> = {
  "c-rings": (
    <>
      <circle cx="37" cy="62" r="20" fill="none" stroke="#c9a14a" strokeWidth="6" />
      <circle cx="63" cy="62" r="20" fill="none" stroke="#e6ca7a" strokeWidth="6" />
      <circle cx="37" cy="62" r="20" fill="none" stroke="#fff3c4" strokeWidth="1.5" opacity=".7" />
      <path d="M43 26l7 9 7-9-3-9h-8z" fill="#a8dcf5" stroke="#4f6f86" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M43 26h14M47 17l-2 9 5 9M53 17l2 9-5 9" fill="none" stroke="#4f6f86" strokeWidth="1" />
    </>
  ),
  "c-church": (
    <>
      <path d="M22 90V54l28-18 28 18v36z" fill="#f7efe0" stroke="#6b5646" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M17 57l33-23 33 23" fill="none" stroke="#c4694a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 34V14M42 22h16" fill="none" stroke="#d4a94a" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M41 90V75a9 9 0 0118 0v15z" fill="#8a5a3c" stroke="#6b5646" strokeWidth="1.5" />
      <circle cx="50" cy="55" r="6" fill="#bfe3f5" stroke="#6b5646" strokeWidth="1.5" />
      <path d="M12 90h76" fill="none" stroke="#6b5646" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  "c-bouquet": (
    <>
      <path d="M50 90L34 56M50 90V50M50 90l16-34" fill="none" stroke="#5f8f5a" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M38 64q-14 2-18-9 11-3 18 9zM62 64q14 2 18-9-11-3-18 9z" fill="#86b27c" stroke="#5f8f5a" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="33" cy="46" r="10" fill="#f4a6b5" stroke="#c7667c" strokeWidth="1.3" />
      <circle cx="33" cy="46" r="3.6" fill="#ffe3a3" />
      <circle cx="50" cy="33" r="11" fill="#f9d2d9" stroke="#d0788c" strokeWidth="1.3" />
      <circle cx="50" cy="33" r="4" fill="#ffe3a3" />
      <circle cx="67" cy="46" r="10" fill="#ee8ba0" stroke="#bd5a72" strokeWidth="1.3" />
      <circle cx="67" cy="46" r="3.6" fill="#ffe3a3" />
      <path d="M41 77h18" fill="none" stroke="#d4a94a" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M45 80q-7 7-4 12M55 80q7 7 4 12" fill="none" stroke="#d4a94a" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "c-cake": (
    <>
      <path d="M24 88V66h52v22z" fill="#f6c5cf" stroke="#8a5a64" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 66V48h36v18z" fill="#fff0e0" stroke="#8a5a64" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M41 48V33h18v15z" fill="#f6c5cf" stroke="#8a5a64" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M26 68q5 7 10 0t10 0 10 0 10 0 8 0" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="79" r="2" fill="#e58a9a" />
      <circle cx="50" cy="80" r="2" fill="#e58a9a" />
      <circle cx="66" cy="79" r="2" fill="#e58a9a" />
      <path d="M16 88h68" fill="none" stroke="#8a5a64" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M50 33V23" fill="none" stroke="#8a5a64" strokeWidth="2" strokeLinecap="round" />
      <path d="M50 23c-4-4-3-9 0-13 3 4 4 9 0 13z" fill="#ffb347" stroke="#e07b2f" strokeWidth="1.2" />
    </>
  ),
  "c-champagne": (
    <>
      <g transform="rotate(-14 36 58)">
        <path d="M27 22h18l-2 32q-7 7-14 0z" fill="#fff6d6" stroke="#9b7d3f" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M28.5 36h15l-1 18q-6.5 6-13 0z" fill="#f2cf6b" />
        <path d="M36 56v22M27 80h18" fill="none" stroke="#9b7d3f" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g transform="rotate(14 64 58)">
        <path d="M55 22h18l-2 32q-7 7-14 0z" fill="#fff6d6" stroke="#9b7d3f" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M56.5 36h15l-1 18q-6.5 6-13 0z" fill="#f2cf6b" />
        <path d="M64 56v22M55 80h18" fill="none" stroke="#9b7d3f" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <path d="M50 8v10M45 13h10" fill="none" stroke="#e0b341" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="40" cy="42" r="1.6" fill="#fff" />
      <circle cx="62" cy="40" r="1.6" fill="#fff" />
      <circle cx="68" cy="47" r="1.2" fill="#fff" />
    </>
  ),
  "c-cocktail": (
    <>
      <path d="M20 28h60L50 60z" fill="#fde0e5" stroke="#8a5a64" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M26 35h48L50 58z" fill="#f48fa5" />
      <path d="M50 60v25M35 87h30" fill="none" stroke="#8a5a64" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M60 12L50 40" fill="none" stroke="#8a5a64" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="68" cy="30" r="9" fill="#ffd166" stroke="#c98a1b" strokeWidth="1.5" />
      <path d="M68 21v18M59 30h18M62 24l12 12M74 24L62 36" fill="none" stroke="#c98a1b" strokeWidth="1" />
    </>
  ),
  "c-dinner": (
    <>
      <path d="M10 76h80" fill="none" stroke="#9aa0a8" strokeWidth="3" strokeLinecap="round" />
      <path d="M18 76a32 32 0 0164 0z" fill="#e9ecf1" stroke="#6b7280" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M28 66a24 24 0 0111-15" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="50" cy="40" r="5.5" fill="#d4a94a" stroke="#9b7d3f" strokeWidth="1.4" />
      <path d="M20 84h60" fill="none" stroke="#d9c9a8" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M72 24v8M68 28h8" fill="none" stroke="#e0b341" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  "c-disco": (
    <>
      <path d="M50 6v14" fill="none" stroke="#9aa3ad" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="50" cy="54" r="30" fill="#c9d6e8" stroke="#5c6b82" strokeWidth="1.8" />
      <path d="M20 54h60M50 24v60M27 36q23 8 46 0M27 72q23-8 46 0M37 27q-9 27 0 54M63 27q9 27 0 54" fill="none" stroke="#5c6b82" strokeWidth="1" />
      <path d="M31 42l10-4 2 10-10 3z" fill="#f6b3c7" />
      <path d="M58 62l11-3-1 11-9 2z" fill="#ffd98a" />
      <path d="M45 68l8 3-3 9-8-3z" fill="#9fd4f0" />
      <path d="M55 36l9 2-2 9-8-3z" fill="#d9c2f2" />
      <path d="M86 20v10M81 25h10" fill="none" stroke="#e0b341" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 78v8M9 82h8" fill="none" stroke="#e58a9a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  "c-camera": (
    <>
      <rect x="14" y="34" width="72" height="48" rx="8" fill="#f1e4d0" stroke="#6b5646" strokeWidth="1.8" />
      <path d="M33 34l5-10h24l5 10" fill="#d9c5a6" stroke="#6b5646" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="50" cy="58" r="18" fill="#d6eaf5" stroke="#6b5646" strokeWidth="1.8" />
      <circle cx="50" cy="58" r="11" fill="#6aa6c9" stroke="#4a6f87" strokeWidth="1.4" />
      <circle cx="45.5" cy="53.5" r="3.2" fill="#ffffff" opacity=".85" />
      <circle cx="75" cy="44" r="3.2" fill="#e58a9a" />
      <path d="M20 44h10" fill="none" stroke="#c4a882" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  "c-heart": (
    <>
      <path d="M50 86C19 63 13 42 26 30c9-8 20-4 24 6 4-10 15-14 24-6 13 12 7 33-24 56z" fill="#e8798f" stroke="#a74a60" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M29 41q4-9 13-6" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity=".6" />
      <path d="M80 14c3-4 9-2 9 3 0 6-9 10-9 10s-9-4-9-10c0-5 6-7 9-3z" fill="#f5b3bf" stroke="#c76a80" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M14 74c2-3 6-1 6 2 0 4-6 7-6 7s-6-3-6-7c0-3 4-5 6-2z" fill="#f9cdd5" stroke="#c76a80" strokeWidth="1" strokeLinejoin="round" />
    </>
  ),
  pavilion: (
    <>
      <path d="M14 88h72M20 88V52M80 88V52M20 52h60" />
      <path d="M22 52Q50 6 78 52" />
      <path d="M50 14v-6M47 8h6" />
      <path d="M34 88V60q0-8 8-8h16q8 0 8 8v28" />
      <path d="M50 52v36M42 70h16" />
      <path d="M8 88v-14M92 88V74" />
      <circle cx="8" cy="68" r="5" />
      <circle cx="92" cy="68" r="5" />
    </>
  ),
  cocktail: (
    <>
      <path d="M22 30h56L50 60z" fill="currentColor" fillOpacity=".08" />
      <path d="M50 60v26M34 88h32" />
      <path d="M30 36h40" opacity=".5" />
      <path d="M62 34l18-22" />
      <path d="M72 20l8 2M68 26l9 0" opacity=".7" />
      <circle cx="40" cy="42" r="2.4" />
    </>
  ),
  cloche: (
    <>
      <path d="M16 70a34 32 0 0 1 68 0z" fill="currentColor" fillOpacity=".08" />
      <path d="M8 74h84M10 80h80" />
      <path d="M50 38v-6M45 32h10" />
      <path d="M26 60q6-14 22-18" opacity=".6" />
      <path d="M14 52V30M14 30c-3 4-3 8 0 10 3-2 3-6 0-10z" />
    </>
  ),
  disco: (
    <>
      <path d="M50 4v14" />
      <circle cx="50" cy="48" r="30" fill="currentColor" fillOpacity=".08" />
      <path d="M20 48h60M50 18v60M28 28q22 10 44 0M28 68q22-10 44 0M36 22q-12 26 0 52M64 22q12 26 0 52" opacity=".75" />
      <path d="M86 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM12 80l1.5 4 4 1.5-4 1.5L12 91l-1.5-4-4-1.5 4-1.5z" />
    </>
  ),
  toast: (
    <>
      <path d="M18 38l20 6-6 22q-3 8-10 6t-6-10z" fill="currentColor" fillOpacity=".08" />
      <path d="M80 38l-20 6 6 22q3 8 10 6t6-10z" fill="currentColor" fillOpacity=".08" />
      <path d="M26 72l-4 16M18 90h14M72 72l4 16M68 90h14" />
      <path d="M50 8a14 14 0 1 0 12 20 11 11 0 1 1-12-20z" />
      <path d="M46 46l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" opacity=".7" />
    </>
  ),
  clock: (
    <>
      <circle cx="50" cy="56" r="30" fill="currentColor" fillOpacity=".06" />
      <circle cx="50" cy="56" r="25" opacity=".6" />
      <path d="M50 31v5M50 76v5M25 56h5M70 56h5M32 38l3 3M68 38l-3 3M32 74l3-3M68 74l-3-3" />
      <path d="M50 56V40M50 56l12 8" />
      <circle cx="50" cy="56" r="1.8" fill="currentColor" />
      <path d="M44 26h12v-6H44zM50 20v-8" />
      <circle cx="50" cy="8" r="5" />
    </>
  ),
  ring: (
    <>
      <circle cx="38" cy="58" r="22" />
      <circle cx="62" cy="58" r="22" />
      <circle cx="38" cy="58" r="17" opacity=".5" />
      <circle cx="62" cy="58" r="17" opacity=".5" />
      <path d="M44 14l6 8 6-8-3-6h-6z" />
    </>
  ),
  bouquet: (
    <>
      <path d="M50 90L33 54M50 90V46M50 90l17-36" />
      <path d="M41 76h18" opacity=".6" />
      <path d="M44 80q-7 7-5 12M56 80q7 7 5 12" />
      <circle cx="32" cy="44" r="9" fill="currentColor" fillOpacity=".07" />
      <circle cx="32" cy="44" r="4" opacity=".6" />
      <circle cx="50" cy="32" r="10" fill="currentColor" fillOpacity=".07" />
      <circle cx="50" cy="32" r="4.5" opacity=".6" />
      <circle cx="68" cy="44" r="9" fill="currentColor" fillOpacity=".07" />
      <circle cx="68" cy="44" r="4" opacity=".6" />
    </>
  ),
  church: (
    <>
      <path d="M22 88V56L50 38l28 18v32z" fill="currentColor" fillOpacity=".07" />
      <path d="M14 88h72" />
      <path d="M42 88V72a8 8 0 0116 0v16" />
      <path d="M50 38V22M43 29h14" />
      <circle cx="50" cy="55" r="5" opacity=".7" />
    </>
  ),
  books: (
    <>
      <path d="M20 84h60V72H20zM25 72h50V60H25zM30 60h40V48H30z" fill="currentColor" fillOpacity=".07" />
      <path d="M26 78h48M31 66h38M36 54h28" opacity=".5" />
      <path d="M50 48V34M44 40h12" />
      <path d="M72 72q8-6 8 6" opacity=".6" />
    </>
  ),
  cake: (
    <>
      <path d="M26 86V64h48v22zM34 64V46h32v18zM42 46V30h16v16z" fill="currentColor" fillOpacity=".07" />
      <path d="M18 86h64" />
      <path d="M26 74q6 6 12 0t12 0 12 0 12 0" opacity=".7" />
      <path d="M50 30V20M50 20c-3-3-3-6 0-9 3 3 3 6 0 9z" />
    </>
  ),
};

/* Deterministic star field so server and client render the same dots. */
function starfield(seed: string, count: number) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: rnd() * 100,
    y: rnd() * 100,
    s: 1 + Math.round(rnd() * 2),
    o: 0.25 + rnd() * 0.5,
    pulse: rnd() > 0.7,
  }));
}

export function Stars({ seed, count = 26 }: { seed: string; count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {starfield(seed, count).map((p, i) => (
        <span
          key={i}
          className={`absolute rounded-full bg-white ${p.pulse ? "animate-pulse" : ""}`}
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, opacity: p.o }}
        />
      ))}
    </div>
  );
}

/* ---- Ornate frame for the menu: a stretchy border + fixed-size bow and corner sprigs ---- */

function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true" {...STROKE}>
      <path d="M6 54C6 28 28 6 54 6" />
      <path d="M12 46c-6-2-8-8-6-12 5 0 8 4 6 12zM22 30c-6 0-10-5-9-10 6 0 10 4 9 10zM38 16c-4-4-3-10 1-12 3 5 2 9-1 12z" fill="currentColor" fillOpacity=".12" />
      <circle cx="16" cy="16" r="6" fill="currentColor" fillOpacity=".1" />
      <circle cx="16" cy="16" r="2.4" />
    </svg>
  );
}

function Bow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden="true" {...STROKE}>
      <path d="M60 30C48 10 18 4 10 16c-6 10 8 22 50 14zM60 30c12-20 42-26 50-14 6 10-8 22-50 14z" fill="currentColor" fillOpacity=".1" />
      <path d="M60 30c-10 8-22 20-24 28M60 30c10 8 22 20 24 28" />
      <rect x="52" y="22" width="16" height="16" rx="6" fill="currentColor" fillOpacity=".18" />
    </svg>
  );
}

export function MenuFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-md px-10 pb-14 pt-24 sm:px-14">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <rect x="14" y="40" rx="18" style={{ width: "calc(100% - 28px)", height: "calc(100% - 54px)" }} fill="rgba(255,255,255,0.03)" stroke="currentColor" strokeWidth="1.5" />
        <rect x="24" y="50" rx="12" style={{ width: "calc(100% - 48px)", height: "calc(100% - 74px)" }} fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="1" />
      </svg>
      <Bow className="absolute left-1/2 top-3 w-28 -translate-x-1/2 text-ivory/90" />
      <Sprig className="absolute left-2 top-9 w-14 text-ivory/90" />
      <Sprig className="absolute right-2 top-9 w-14 -scale-x-100 text-ivory/90" />
      <Sprig className="absolute bottom-2 left-2 w-14 -scale-y-100 text-ivory/90" />
      <Sprig className="absolute bottom-2 right-2 w-14 -scale-100 text-ivory/90" />
      <div className="relative">{children}</div>
    </div>
  );
}
