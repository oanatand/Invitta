"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { BackLink } from "@/components/BackLink";
import { Illustration, MenuFrame, Stars } from "@/components/InvitationArt";
import { MODEL_IMAGES } from "@/lib/assets";
import { eventDayLabel } from "@/lib/event-date";
import { isPast, longDate } from "@/lib/dates";
import { BurgundyCountdown, BurgundyDetails, BurgundyHero, BurgundySchedule, BurgundyThanks, EnvelopeGate } from "@/components/BurgundyParts";
import { HeroTimer, useCountdown } from "@/components/HeroTimer";
import { mapsEmbedUrl, mapsUrl } from "@/lib/maps";
import {
  BURGUNDY_SLUG,
  HEADER_FONTS,
  HEADER_FONT_SIZE,
  MIDNIGHT_SLUG,
  withDefaults,
  navOnLeft,
  isColorIcon,
  type IconKey,
  type InvitationContent,
  type MenuCourse,
  type ScheduleItem,
} from "@/lib/invitation-content";

type Section = { key: string; label: string; enabled: boolean; bgImage?: string; bgPos?: string; bgDim?: number; bgColor?: string; font?: string };
type Data = Record<string, any> & { sections?: Section[] };

const FONT_MAP: Record<string, string> = Object.fromEntries(HEADER_FONTS.map((f) => [f.id, f.family]));

/** The cover text size the couple chose (60–160 %), as a multiplier. */
const headerScale = (d: Data) => {
  const n = Number(d.headerFontSize);
  return Number.isFinite(n) && n > 0 ? Math.min(HEADER_FONT_SIZE.max, Math.max(HEADER_FONT_SIZE.min, n)) / 100 : 1;
};

const SCRIPT_FONT = '"Italianno", "Great Vibes", cursive';
const DIDONE = '"Playfair Display", "Bodoni Moda", serif';

/** Section title: Italianno script for most designs, Playfair capitals for Burgundy Seal (like its own pages). */
const H = (d: Data, extra: string, scriptSize: string) => ({
  className: `${extra} ${d.__burgundy ? "text-3xl sm:text-4xl" : scriptSize}`,
  style: (d.__burgundy
    ? { fontFamily: DIDONE, fontWeight: 300, textTransform: "uppercase", letterSpacing: "0.06em", lineHeight: 1.2 }
    : { fontFamily: SCRIPT_FONT, lineHeight: 1 }) as React.CSSProperties,
});

/** Small label ("Părinții noștri"): script at a size that stays legible, or tracked capitals on Burgundy Seal. */
const L = (d: Data, px: number, extra = "") =>
  d.__burgundy
    ? { className: `${extra} text-[11px] uppercase tracking-[0.35em] opacity-80`, style: { fontFamily: DIDONE } as React.CSSProperties }
    : { className: `${extra} italic opacity-90`, style: { fontFamily: SCRIPT_FONT, fontSize: px } as React.CSSProperties };
const WOOD = "#2f3b32"; // dark green wood tone (the standard background)

/** Each design has one fixed background colour (the text is light, so these are dark tones). */
const MIDNIGHT_BG = "#1b2a22"; // Midnight Garden: a night sky rather than a wood panel
const BURGUNDY_BG = "#3a0507"; // Burgundy Seal: the signature wine red
const bgOf = (d: Data): string => {
  if (d.__transparent) return "transparent";
  return d.__burgundy ? BURGUNDY_BG : d.__midnight ? MIDNIGHT_BG : WOOD;
};


/**
 * Renders an invitation from its saved content.
 * - preview: the couple's own view from the editor (RSVP form is inert, "✕" goes back to the editor)
 * - public:  what guests see at /invitatie/[slug] (RSVP form submits to the API)
 */
export function InvitationRenderer({
  content,
  slug,
  modelSlug,
  backHref = "/dashboard/invitatie",
}: {
  content: Record<string, any>;
  /** Pass the invitation slug to enable the live RSVP form (public page). */
  slug?: string;
  /** The collection model the invitation uses; Midnight Garden adds the timeline, menu and stars. */
  modelSlug?: string;
  /** Where the "✕" of the preview goes. */
  backHref?: string;
}) {
  const data0 = withDefaults(content as Partial<InvitationContent>, modelSlug);
  const data: Data = {
    ...data0,
    __midnight: modelSlug === MIDNIGHT_SLUG,
    __burgundy: modelSlug === BURGUNDY_SLUG,
    // The couple chooses where the links go; unset, two designs carry them down the left side and the rest in the top bar.
    __navRight: navOnLeft(data0.navPosition, modelSlug),
    // The two designs whose own cover is pale: their cover text is dark (an uploaded picture keeps light text).
    __lightHero: (modelSlug === "minimal-ivory" || modelSlug === "floral-beige") && data0.heroImage === MODEL_IMAGES[modelSlug],
  };
  const sections: Section[] = data.sections ?? [];
  const enabled = sections.filter((s) => s.enabled);
  const has = (k: string) => enabled.some((s) => s.key === k);

  return (
    <div data-invitation className="min-h-screen" style={{ background: bgOf(data), color: "#f7f3ea", fontVariantNumeric: "lining-nums" }}>
      {data.__burgundy && data.envelope !== false && <EnvelopeGate data={data} />}
      {data.__burgundy ? (
        // The cover carries the names and date, so this model only needs a way back.
        !slug && (
          <CloseLink
            href={backHref}
            className="fixed right-5 top-5 z-50 flex h-8 w-8 items-center justify-center rounded-full text-lg text-ivory/80 transition hover:text-ivory"
          />
        )
      ) : (
        <TopNav data={data} has={has} showClose={!slug} backHref={backHref} />
      )}

      <div className="scroll-smooth">
        {enabled.map((s) => {
          // Civil ceremony, religious ceremony and party are one section with one background:
          // the first of them hosts all of them, the others draw nothing.
          if (isPlace(s.key)) {
            const places = enabled.filter((x) => isPlace(x.key));
            if (places[0].key !== s.key) return null;
            const pick = <K extends keyof Section>(k: K) => places.find((x) => x[k])?.[k];
            const host: Section = { ...s, bgImage: pick("bgImage"), bgPos: pick("bgPos"), bgDim: pick("bgDim"), bgColor: pick("bgColor"), font: pick("font") };
            return <SectionBlock key="places" section={host} data={data} slug={slug} />;
          }
          return <SectionBlock key={s.key} section={s} data={data} slug={slug} />;
        })}
      </div>
    </div>
  );
}

/** The invitation's menu: the title at the top, the links in the top bar, or down the left side for two designs (names are the couple's own). */
function TopNav({ data, has, showClose, backHref }: { data: Data; has: (k: string) => boolean; showClose: boolean; backHref: string }) {
  const links = [
    has("story") && { href: "#ce", label: data.navStory || "Ce?" },
    (has("countdown") || has("hero")) && { href: "#cand", label: data.navWhen || "Când?" },
    (has("civil") || has("religious") || has("party")) && { href: "#unde", label: data.navWhere || "Unde?" },
    has("schedule") && { href: "#program", label: data.navProgram || "Program" },
    has("rsvp") && { href: "#confirmare", label: data.navRsvp || "Confirmare" },
  ].filter(Boolean) as { href: string; label: string }[];
  const navFamily = data.navFont ? FONT_MAP[data.navFont] : undefined;
  const navStyle = navFamily ? { fontFamily: navFamily } : undefined;
  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 py-5 flex items-center justify-between pointer-events-none">
        {data.navTitleShow !== false ? (
          <div className="text-ivory [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
            <div className="font-serif text-lg sm:text-xl" style={navStyle}>{data.navTitle}</div>
            <div className="italic text-xs opacity-80 mt-0.5" style={{ fontFamily: navFamily ?? '"Cormorant Garamond", serif', fontSize: 15 }}>
              {data.navSub ?? data.dateLabel ?? ""}
            </div>
          </div>
        ) : <span />}
        {!data.__navRight && links.length > 0 && (
          <nav aria-label="Meniu invitație" style={navStyle} className="pointer-events-auto hidden items-center gap-10 text-sm tracking-wide text-ivory [text-shadow:0_1px_12px_rgba(0,0,0,0.5)] sm:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="transition hover:opacity-70">{l.label}</a>
            ))}
          </nav>
        )}
        {showClose ? (
          <CloseLink
            href={backHref}
            className="pointer-events-auto h-8 w-8 rounded-full flex items-center justify-center text-ivory/80 hover:text-ivory transition text-lg"
          />
        ) : <span className="h-8 w-8" />}
      </div>
      {data.__navRight && links.length > 0 && (
        <nav
          aria-label="Meniu invitație"
          style={navStyle}
          className="fixed left-6 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-1 border-l border-ivory/40 text-ivory sm:flex lg:left-10 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]"
        >
          {links.map((l) => (
            <a key={l.href} href={l.href} className="group relative -ml-px border-l border-transparent py-2 pl-5 text-sm tracking-wide opacity-80 transition hover:border-ivory hover:opacity-100">
              <span aria-hidden="true" className="absolute -left-[3px] top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-ivory/70 transition group-hover:scale-125 group-hover:bg-ivory" />
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}

const EDITOR_HREF = "/dashboard/invitatie";

/**
 * The "✕" of a non-public view. From the couple's preview it returns to the editor; from a demo it goes
 * back to wherever the visitor came from (the landing page), falling back to the landing page.
 */
function CloseLink({ href, className }: { href: string; className: string }) {
  if (href === EDITOR_HREF) {
    return (
      <Link href={href} title="Înapoi la editor" className={className}>
        ✕
      </Link>
    );
  }
  return (
    <BackLink fallback={href} className={className}>
      ✕
    </BackLink>
  );
}

/**
 * Every section sits in one wrapper that owns the background (palette colour, or the section's own
 * picture under a dark veil) and the star field; the section itself is transparent on top of it.
 */
/** "#rrggbb" → true when it is a light colour (dark text reads on it). Unknown input counts as dark. */
function isLight(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4;
}

const LIGHT_PANEL = "#efe9df"; // "where" and "our story" read as a paper-toned page by default
const SECTION_DEFAULT_BG: Record<string, string> = { civil: LIGHT_PANEL, religious: LIGHT_PANEL, party: LIGHT_PANEL, story: LIGHT_PANEL };

function SectionBlock({ section, data, slug }: { section: Section; data: Data; slug?: string }) {
  const img = section.key !== "hero" ? section.bgImage : undefined;
  const bg = section.bgColor || (data.__burgundy ? undefined : SECTION_DEFAULT_BG[section.key]) || bgOf(data);
  // With a picture the veil makes it dark; otherwise the colour decides the text colour. The inner
  // sections read these variables (text-ivory, text-foreground, the lace of Burgundy Seal).
  const light = !img && isLight(bg);
  const fg = light ? "#2b2b2b" : data.__burgundy ? "#f4e9e4" : "#f7f3ea";
  const secFont = section.font ? FONT_MAP[section.font] : undefined;
  const vars = { ...(secFont ? { "--sec-font": secFont } : {}), "--ivory": fg, "--foreground": fg, "--sec-fg": fg, "--sec-bg": img ? "#000" : bg, color: fg } as React.CSSProperties;
  return (
    <div className={`relative overflow-hidden${secFont ? " sec-font" : ""}`} style={{ background: bg, ...vars }}>
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: section.bgPos || undefined }} />
      )}
      {img && !!section.bgDim && <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${section.bgDim / 100})` }} />}
      {data.__midnight && <Stars seed={section.key} />}
      <div className={`relative z-10${img ? " [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]" : ""}`}>
        <SectionInner section={section} data={{ ...data, __transparent: true }} slug={slug} />
      </div>
    </div>
  );
}

function SectionInner({ section, data, slug }: { section: Section; data: Data; slug?: string }) {
  switch (section.key) {
    case "hero":
      return data.__burgundy ? <BurgundyHero data={data} /> : <HeroSection data={data} />;
    case "countdown":
      return (
        <>
          {data.__burgundy ? <BurgundyCountdown data={data} /> : <CountdownSection data={data} />}
          {data.showParents && <ParentsSection data={data} />}
        </>
      );
    case "quote":
      return <QuoteSection data={data} />;
    case "gallery":
      return <GallerySection data={data} />;
    case "couple":
      return <CoupleSection data={data} />;
    case "civil":
    case "religious":
    case "party":
      // grouped into one EventDetails section, render once on the first key seen
      return <EventDetailsAnchor data={data} sectionKey={section.key} />;
    case "schedule":
      return data.__burgundy ? <BurgundySchedule data={data} /> : data.__midnight ? <ScheduleSection data={data} /> : <ProgramListSection data={data} />;
    case "details":
      return <BurgundyDetails data={data} />;
    case "menu":
      return <MenuSection data={data} />;
    case "story":
      return <StorySection data={data} />;
    case "thanks":
      return data.__burgundy ? <BurgundyThanks data={data} /> : <ThanksSection data={data} />;
    case "rsvp":
      return <RsvpSection data={data} slug={slug} />;
    default:
      return null;
  }
}

const isPlace = (k: string) => ["civil", "religious", "party"].includes(k);

/**
 * "Detaliile evenimentului" has three layouts (chosen in the editor):
 * - stacked (the default): every ceremony is its own section, one under another, each with its own background;
 * - columns / timeline: the ceremonies that follow each other form one block (one background, the first one's).
 */
function EventDetailsAnchor({ data }: { data: Data; sectionKey: string }) {
  const places = ((data.sections ?? []) as Section[]).filter((s) => s.enabled && isPlace(s.key)).map((s) => s.key);
  if (places.length === 0) return null;
  const layout = data.detailsLayout === "columns" || data.detailsLayout === "timeline" ? data.detailsLayout : "stacked";
  return <EventDetailsSection data={data} places={places} withTitle layout={layout} />;
}

/* ============================ Hero ============================ */

function HeroSection({ data }: { data: Data }) {
  const font = FONT_MAP[data.headerFont] ?? FONT_MAP.cormorant;
  const names = [data.brideFirst, data.groomFirst].filter(Boolean).join(" & ") || "Olivia & Albert";

  return (
    <section id="ce" className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center text-center px-6" style={{ background: bgOf(data) }}>
      {data.heroImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: data.heroImagePos || undefined }} />
      )}
      {data.heroImage && !!data.heroImageDim && <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${data.heroImageDim / 100})` }} />}
      <div className={`relative z-10 animate-fade-in pt-24 pb-16 ${data.__lightHero ? "text-noir" : "text-ivory [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]"}`}>
        <p className="uppercase tracking-[0.4em] opacity-90" style={{ fontSize: `${11 * headerScale(data)}px` }}>{data.heroIntro}</p>
        {data.heroSmall && <p className="mt-3 opacity-80" style={{ fontSize: `${1.125 * headerScale(data)}rem` }}>{data.heroSmall}</p>}

        <h1
          className={`mt-10 ${data.__lightHero ? "text-noir" : "text-white"}`}
          style={{ fontFamily: SCRIPT_FONT, lineHeight: 1, fontSize: `calc(clamp(3.75rem, 9vw, 6rem) * ${headerScale(data)})` }}
        >
          {data.heroTitle || "Ne căsătorim!"}
        </h1>

        <p className="mt-10 leading-tight" style={{ fontFamily: font, fontSize: `calc(clamp(2.25rem, 6vw, 3.75rem) * ${headerScale(data)})` }}>
          {names}
        </p>
      </div>
    </section>
  );
}

/* ============================ Schedule (timeline) ============================ */

/** The program as a simple list: the time, then what happens (the couple's own words). */
function ProgramListSection({ data }: { data: Data }) {
  const items: ScheduleItem[] = (Array.isArray(data.schedule) ? data.schedule : []).filter((it: ScheduleItem) => it.time || it.title);
  if (items.length === 0) return null;
  return (
    <section id="program" className="px-6 py-14 sm:py-16">
      <div className="mx-auto max-w-xl text-center">
        <h2 {...H(data, "", "text-5xl sm:text-6xl")}>{data.scheduleTitle || "Programul evenimentului"}</h2>
        <ol className="mt-14 text-left">
          {items.map((it, i) => (
            <li key={i} className={`grid grid-cols-[4.5rem_1fr] items-baseline gap-x-5 py-5 sm:grid-cols-[5.5rem_1fr] ${i > 0 ? "border-t border-current/15" : ""}`}>
              <span className="font-serif text-2xl tabular-nums sm:text-3xl">{it.time}</span>
              <span>
                <span className="block font-serif text-xl leading-snug sm:text-2xl">{it.title}</span>
                {it.desc && <span className="mt-1 block font-serif text-base italic opacity-80">{it.desc}</span>}
              </span>
            </li>
          ))}
        </ol>
        {data.scheduleNote && <p className="mx-auto mt-10 max-w-md font-serif text-lg italic opacity-80">{data.scheduleNote}</p>}
      </div>
    </section>
  );
}

const TIMELINE_ART = "text-ivory opacity-80";

function ScheduleSection({ data }: { data: Data }) {
  const items: ScheduleItem[] = Array.isArray(data.schedule) ? data.schedule : [];
  if (items.length === 0) return null;
  return (
    <section id="program" className="px-6 py-14 sm:py-16 text-ivory">
      <div className="mx-auto max-w-2xl text-center">
        {data.dateLabel && (
          <p className="text-[11px] uppercase tracking-[0.4em] opacity-70">{data.dateLabel}</p>
        )}
        <h2 className="mt-6 text-6xl sm:text-7xl" style={{ fontFamily: SCRIPT_FONT, lineHeight: 1 }}>
          {data.scheduleTitle || "Seara"}
        </h2>
        <div className="mx-auto mt-8 h-px w-20 bg-ivory/40" />
      </div>

      <div className="relative mx-auto mt-16 max-w-2xl">
        {/* the vertical rule runs through the dot column */}
        <div className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-ivory/30" />
        <ol className="space-y-14">
          {items.map((it, i) => {
            const left = i % 2 === 1; // odd rows put the text on the left, the picture on the right
            return (
              <li key={i} className="relative grid grid-cols-2 items-center gap-x-10">
                <span
                  className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ivory/80"
                  style={{ background: i % 2 === 0 ? "var(--sec-fg)" : "var(--sec-bg)" }}
                />
                <div className={left ? "order-2 text-left" : "order-1 flex justify-end"}>
                  {left ? <TimelineText it={it} /> : <Illustration icon={it.icon} className={`h-24 w-24 ${TIMELINE_ART}`} />}
                </div>
                <div className={left ? "order-1 flex justify-start sm:justify-end" : "order-2 text-left"}>
                  {left ? <Illustration icon={it.icon} className={`h-24 w-24 ${TIMELINE_ART}`} /> : <TimelineText it={it} />}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {data.scheduleNote && (
        <p className="mx-auto mt-20 max-w-md text-center font-serif text-lg italic leading-relaxed opacity-80">
          {data.scheduleNote}
        </p>
      )}
    </section>
  );
}

function TimelineText({ it }: { it: ScheduleItem }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.35em] opacity-70">{it.time}</p>
      <p className="mt-1 font-serif text-2xl leading-tight">{it.title}</p>
      {it.desc && <p className="mt-1.5 font-serif text-base italic leading-snug opacity-80">{it.desc}</p>}
    </div>
  );
}

/* ============================ Dinner menu ============================ */

function MenuSection({ data }: { data: Data }) {
  const courses: MenuCourse[] = Array.isArray(data.menuCourses) ? data.menuCourses : [];
  if (courses.length === 0 && !data.menuTitle) return null;
  return (
    <section id="meniu" className="px-6 py-14 sm:py-16 text-ivory">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-6xl sm:text-7xl" style={{ fontFamily: SCRIPT_FONT, lineHeight: 1 }}>
          {data.menuTitle || "Cina"}
        </h2>
        {data.menuSubtitle && (
          <p className="mt-8 text-[11px] uppercase tracking-[0.4em] opacity-60">{data.menuSubtitle}</p>
        )}
        <div className="mx-auto mt-8 h-px w-20 bg-ivory/40" />
      </div>
      <div className="mt-12 text-ivory/90">
        <MenuFrame>
          <div className="space-y-9 text-center text-ivory">
            {courses.map((c, i) => (
              <div key={i}>
                {c.label && <p className="text-[10px] uppercase tracking-[0.4em] opacity-50">{c.label}</p>}
                <p className="mt-2 font-serif text-xl leading-snug">{c.text}</p>
                {c.note && <p className="mt-1 font-serif text-xs italic opacity-70">{c.note}</p>}
              </div>
            ))}
          </div>
        </MenuFrame>
      </div>
    </section>
  );
}

/* ============================ Countdown ============================ */

function CountdownSection({ data }: { data: Data }) {
  const day = eventDayLabel(data.date) ?? data.dateLabel ?? "";
  const city = [data.partyCity, data.religiousCity, data.civilCity].find(Boolean) || "";

  return (
    <section id="cand" className="px-6 py-14 sm:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p {...L(data, 42)}>Nunta noastră</p>
        <h2 {...H(data, "mt-3", "text-5xl sm:text-6xl")}>{day}</h2>
        {data.time && <p className="mt-5 font-serif text-2xl">{`La ora ${data.time}`}</p>}
        {city && <p {...L(data, 32, "mt-4")}>{city}</p>}
        <HeroTimer data={data} className="mt-12" />
      </div>
    </section>
  );
}

/* ============================ Couple / Parents (compact) ============================ */

function CoupleSection({ data }: { data: Data }) {
  if (!data.brideFirst && !data.groomFirst) return null;
  return (
    <section className="px-6 py-12 sm:py-14" style={{ background: bgOf(data) }}>
      <div className="mx-auto max-w-3xl grid sm:grid-cols-2 gap-10 text-center text-ivory">
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] opacity-70">Mireasă</p>
          <h3 {...H(data, "mt-3", "text-6xl")}>{data.brideFirst}</h3>
          {data.brideLast && <p className="mt-1 font-serif opacity-80">{data.brideLast}</p>}
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] opacity-70">Mire</p>
          <h3 {...H(data, "mt-3", "text-6xl")}>{data.groomFirst}</h3>
          {data.groomLast && <p className="mt-1 font-serif opacity-80">{data.groomLast}</p>}
        </div>
      </div>
    </section>
  );
}

function ParentsSection({ data }: { data: Data }) {
  if (!data.parentsNames && !data.godparentsNames) return null;
  return (
    <section className="px-6 pb-14 pt-2 sm:pb-16">
      <div className="mx-auto max-w-2xl text-center space-y-10 text-ivory">
        {data.parentsNames && (
          <div>
            <p {...L(data, 36)}>
              {data.parentsLabel || "Părinții noștri"}
            </p>
            <p className="mt-4 font-serif text-xl whitespace-pre-line">{data.parentsNames}</p>
          </div>
        )}
        {data.godparentsNames && (
          <div>
            <p {...L(data, 36)}>
              {data.godparentsLabel || "Nașii"}
            </p>
            <p className="mt-4 font-serif text-xl whitespace-pre-line">{data.godparentsNames}</p>
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================ Event details ("Unde?") ============================ */


function EventDetailsSection({
  data,
  places,
  withTitle = true,
  layout = "stacked",
}: {
  data: Data;
  places: string[];
  withTitle?: boolean;
  layout?: "stacked" | "columns" | "timeline";
}) {
  const day = eventDayLabel(data.date);
  const place = (title: string, k: "civil" | "religious" | "party") => ({
    key: k,
    title,
    time: data[`${k}Date`] as string,
    venue: data[`${k}Venue`] as string,
    address: data[`${k}Address`] as string,
    city: data[`${k}City`] as string,
    placeId: data[`${k}PlaceId`] as string,
    showMap: data[`${k}ShowMap`] === true,
  });
  const map = {
    civil: place("Cununia civilă", "civil"),
    religious: place("Cununia religioasă", "religious"),
    party: place("Petrecerea", "party"),
  } as const;
  type P = (typeof map)[keyof typeof map];
  const items = places.map((k) => map[k as keyof typeof map]).filter((p) => p && (p.venue || p.address || p.time));

  /** The map: the embedded map if the couple asked for it, otherwise the "Vezi hartă" button. */
  const mapPart = (p: P) =>
    mapsUrl(p) && p.showMap && mapsEmbedUrl(p) ? (
      <div className="mt-7">
        <iframe
          src={mapsEmbedUrl(p)!}
          title={`Harta: ${p.title}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="aspect-[4/3] w-full rounded-[4px] border-0 bg-black/10"
        />
        <a href={mapsUrl(p)!} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs uppercase tracking-[0.25em] underline underline-offset-4 opacity-80 hover:opacity-100">
          Deschide în Google Maps
        </a>
      </div>
    ) : (
      mapsUrl(p) && (
        <a
          href={mapsUrl(p)!}
          target="_blank"
          rel="noreferrer"
          className="mt-7 inline-block rounded-[4px] px-7 py-3 text-xs uppercase tracking-[0.25em] transition-opacity hover:opacity-85"
          style={{ background: "var(--sec-fg)", color: "var(--sec-bg)" }}
        >
          Vezi hartă
        </a>
      )
    );

  /** One ceremony as centred text (the stacked and the horizontal layouts). */
  const body = (p: P, titleSize: string) => (
    <>
      <h3 {...H(data, "", titleSize)}>{p.title}</h3>
      {(day || p.time) && (
        <div className="mt-6">
          {day && <div className="font-serif text-2xl">{day}</div>}
          {p.time && <div className="mt-1 font-serif text-xl opacity-85">{`Ora ${p.time}`}</div>}
        </div>
      )}
      <div className="mt-5 font-serif leading-7">
        {p.venue && <div className="text-2xl leading-snug">{p.venue}</div>}
        {p.address && <div className="mt-1 text-lg opacity-85">{p.address}</div>}
        {p.city && <div className="text-lg opacity-85">{p.city}</div>}
      </div>
      {mapPart(p)}
    </>
  );

  return (
    <section id={withTitle ? "unde" : undefined} className={`relative px-6 ${withTitle ? "py-14 sm:py-16" : "py-10 sm:py-12"}`}>
      <div className="mx-auto max-w-6xl text-center">
        {withTitle && (
          <h2 {...H(data, "", "text-5xl sm:text-6xl")}>
            Detaliile evenimentului
          </h2>
        )}

        {layout === "stacked" && (
          <div className={`mx-auto max-w-xl ${withTitle ? "mt-14" : ""}`}>
            {items.map((p, i) => (
              <div key={p.key} className={`text-center ${i > 0 ? "mt-10 border-t border-current/15 pt-10" : ""}`}>
                {body(p, "text-5xl")}
              </div>
            ))}
          </div>
        )}

        {layout === "columns" && (
          // Side by side on a wide screen; on a phone a row you swipe through, one ceremony at a time.
          <div
            className={`${withTitle ? "mt-14" : ""} -mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:mx-0 md:grid md:gap-0 md:overflow-visible md:px-0 md:pb-0 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]`}
            style={{ ["--n" as string]: Math.max(items.length, 1) } as React.CSSProperties}
          >
            {items.map((p, i) => (
              <div key={p.key} className={`min-w-[82%] snap-center text-center md:min-w-0 md:px-6 ${i > 0 ? "md:border-l md:border-current/15" : ""}`}>
                {body(p, "text-4xl sm:text-5xl")}
              </div>
            ))}
          </div>
        )}

        {layout === "timeline" && (
          <ol className={`relative mx-auto max-w-3xl ${withTitle ? "mt-14" : ""}`}>
            <div aria-hidden="true" className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-current opacity-30" />
            {items.map((p, i) => {
              const textLeft = i % 2 === 0; // text on the left (right-aligned) with the picture on the right, then the other way round
              const text = (
                <div className={textLeft ? "text-right" : "text-left"}>
                  {day && <p className="font-serif text-base leading-snug opacity-85 sm:text-lg">{`${day},`}</p>}
                  {p.time && <p className="font-serif text-base leading-snug opacity-85 sm:text-lg">{`Ora ${p.time}`}</p>}
                  <h3 className="mt-1 font-serif text-xl font-semibold uppercase leading-tight tracking-wide sm:text-2xl">{p.title}</h3>
                  {p.venue && <p className="mt-4 font-serif text-base leading-snug sm:text-lg">{p.venue}</p>}
                  {(p.address || p.city) && (
                    <p className="mt-1 font-serif text-sm leading-relaxed opacity-70 sm:text-base">{[p.address, p.city].filter(Boolean).join(", ")}</p>
                  )}
                  {mapsUrl(p) && (
                    <a href={mapsUrl(p)!} target="_blank" rel="noreferrer" className="mt-4 inline-block font-serif text-base underline decoration-current/40 underline-offset-[6px] transition-opacity hover:opacity-70">
                      Vezi hartă
                    </a>
                  )}
                </div>
              );
              const art = (
                <div className={`flex ${textLeft ? "justify-start" : "justify-end"}`}>
                  {/^(data:|https?:|\/)/.test(String(data[`${p.key}Icon`] ?? "")) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={data[`${p.key}Icon`] as string} alt="" className="h-24 w-24 object-contain sm:h-36 sm:w-36" />
                  ) : (
                    <Illustration
                      icon={(data[`${p.key}Icon`] as IconKey) || "clock"}
                      className={`h-24 w-24 sm:h-36 sm:w-36 ${isColorIcon(String(data[`${p.key}Icon`])) ? "" : "opacity-80"}`}
                    />
                  )}
                </div>
              );
              return (
                <li key={p.key} className="relative grid grid-cols-2 items-center gap-x-6 py-10 sm:gap-x-14">
                  <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
                  {textLeft ? <>{text}{art}</> : <>{art}{text}</>}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

/* ============================ Quote ============================ */

function QuoteSection({ data }: { data: Data }) {
  if (!data.quoteText) return null;
  const font = data.__burgundy ? DIDONE : undefined;
  return (
    <section id="citat" className="px-6 py-14 sm:py-16">
      <figure className="mx-auto max-w-2xl text-center">
        <span aria-hidden="true" className="block text-7xl leading-none opacity-40" style={{ fontFamily: SCRIPT_FONT }}>“</span>
        <blockquote className="font-serif text-2xl italic leading-snug sm:text-3xl" style={font ? { fontFamily: font, fontWeight: 300 } : undefined}>
          {data.quoteText}
        </blockquote>
        {data.quoteAuthor && (
          <figcaption className="mt-7 text-[11px] uppercase tracking-[0.35em] opacity-75">{`— ${data.quoteAuthor}`}</figcaption>
        )}
      </figure>
    </section>
  );
}

/* ============================ Photos of the couple ============================ */

/**
 * The photos stay hidden: the page only shows the title and a button. Tapping it opens every photo in a
 * full-screen grid; tapping a photo there enlarges it.
 */
function GallerySection({ data }: { data: Data }) {
  const photos: string[] = Array.isArray(data.galleryPhotos) ? data.galleryPhotos.filter(Boolean) : [];
  const [grid, setGrid] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  // The gallery is drawn on <body>, not inside the section: inside it, the window would be cut to the
  // section's height and sit under the top bar.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!grid) return;
    const onKey = (e: KeyboardEvent) => {
      if (open !== null) {
        if (e.key === "Escape") setOpen(null);
        if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length));
        if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
      } else if (e.key === "Escape") setGrid(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [grid, open, photos.length]);

  if (photos.length === 0) return null;
  const close = () => {
    setOpen(null);
    setGrid(false);
  };

  return (
    <section id="poze" className="px-6 py-12 sm:py-14">
      <div className="mx-auto max-w-md text-center">
        <h2 {...H(data, "", "text-5xl sm:text-6xl")}>Momentele noastre</h2>

        <button
          type="button"
          onClick={() => setGrid(true)}
          aria-label={`Deschide galeria, ${photos.length} poze`}
          className="mt-10 inline-flex items-center gap-3 rounded-[4px] border border-current px-8 py-3.5 text-xs uppercase tracking-[0.25em] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="1.6" />
            <path d="M21 16l-5-5-8 8" />
          </svg>
          {`Vezi galeria (${photos.length})`}
        </button>
      </div>

      {mounted && grid && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Galerie foto" className="fixed inset-0 z-[100] overflow-y-auto bg-black/95 px-4 pb-10 pt-20">
          <button type="button" aria-label="Închide galeria" onClick={close} className="fixed right-5 top-5 z-[71] h-10 w-10 rounded-full text-2xl text-white/80 hover:text-white">✕</button>
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {photos.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Mărește poza ${i + 1}`}
                className="aspect-[3/4] overflow-hidden rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.04]" />
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}

      {mounted && grid && open !== null && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Poză" className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-4" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[open]} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label="Înapoi la galerie" onClick={() => setOpen(null)} className="absolute right-5 top-5 h-10 w-10 rounded-full text-2xl text-white/80 hover:text-white">✕</button>
          {photos.length > 1 && (
            <>
              <button type="button" aria-label="Poza anterioară" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + photos.length) % photos.length); }} className="absolute left-3 top-1/2 h-12 w-12 -translate-y-1/2 text-4xl text-white/80 hover:text-white">‹</button>
              <button type="button" aria-label="Poza următoare" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % photos.length); }} className="absolute right-3 top-1/2 h-12 w-12 -translate-y-1/2 text-4xl text-white/80 hover:text-white">›</button>
            </>
          )}
        </div>,
        document.body,
      )}
    </section>
  );
}

/* ============================ Story / Gallery / Thanks ============================ */

function StorySection({ data }: { data: Data }) {
  if (!data.storyTitle && !data.storyText) return null;
  return (
    <section className="px-6 py-14 sm:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <h3 {...H(data, "", "text-5xl sm:text-6xl")}>{data.storyTitle || "Povestea noastră"}</h3>
        <div className="gold-divider mx-auto my-8 w-16" />
        <p className="font-serif text-xl leading-relaxed whitespace-pre-line opacity-90">{data.storyText}</p>
      </div>
    </section>
  );
}

function ThanksSection({ data }: { data: Data }) {
  if (!data.thanksTitle && !data.thanksText) return null;
  return (
    <section className="px-6 py-14 sm:py-16" style={{ background: bgOf(data), color: "#f7f3ea" }}>
      <div className="mx-auto max-w-2xl text-center">
        <h3 className="text-6xl" style={{ fontFamily: SCRIPT_FONT }}>{data.thanksTitle || "Cu drag"}</h3>
        <div className="gold-divider mx-auto my-8 w-16" />
        <p className="font-serif text-xl leading-relaxed opacity-90">{data.thanksText}</p>
      </div>
    </section>
  );
}

/* ============================ RSVP ============================ */

function RsvpSection({ data, slug }: { data: Data; slug?: string }) {
  const live = Boolean(slug);
  const [form, setForm] = useState({ name: "", people: "1", menu: "standard", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "done-yes" | "done-no">("idle");
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState(false);
  const closed = live && isPast(data.rsvpDeadline);
  const couple = [data.brideFirst, data.groomFirst].filter(Boolean).join(" și ");

  const field =
    "w-full rounded-[4px] px-5 py-3.5 text-sm bg-transparent border border-white/30 text-ivory placeholder:text-ivory/60 outline-none focus:border-white/70";
  const label = "text-center text-sm font-medium mb-2";

  const send = async (attend: boolean) => {
    if (!form.name.trim()) {
      setNameError(true);
      document.getElementById("rsvp-name")?.focus();
      return;
    }
    setNameError(false);
    setError("");
    // Preview: the form works, but nothing is sent, so trying it never creates a real reply.
    if (!live) {
      setState(attend ? "done-yes" : "done-no");
      return;
    }
    setState("sending");
    try {
      await api(`/public/invitations/${slug}/rsvp`, {
        body: {
          name: form.name.trim(),
          attend,
          people: Number(form.people) || 1,
          menu: attend && data.askMenu !== false ? form.menu : null,
          message: form.message.trim() || null,
        },
      });
      setState(attend ? "done-yes" : "done-no");
    } catch (e) {
      setError(e instanceof Error ? e.message : "A apărut o eroare.");
      setState("idle");
    }
  };

  return (
    <section id="confirmare" className="px-6 py-14 sm:py-16" style={{ background: bgOf(data), color: "#f7f3ea" }}>
      <div className="mx-auto max-w-xl text-center">
        <h2 {...H(data, "", "text-6xl")}>Confirmare</h2>

        {state === "done-yes" || state === "done-no" ? (
          <div className="mt-12 rounded-md border border-white/30 py-12">
            <p className="font-serif text-3xl">Mulțumim!</p>
            <p className="mt-2 text-sm opacity-80">
              {state === "done-yes" ? "Confirmarea ta a fost trimisă cu drag." : "Ne pare rău că nu poți ajunge. Am notat răspunsul tău."}
            </p>
            {!live && (
              <button type="button" onClick={() => setState("idle")} className="mt-6 text-xs uppercase tracking-[0.25em] underline underline-offset-4 opacity-80 hover:opacity-100">
                Încearcă din nou
              </button>
            )}
          </div>
        ) : (
          <>
            {closed && (
              <p role="status" className="mt-10 rounded-md border border-white/30 px-5 py-4 text-sm">
                Termenul de confirmare a trecut.{couple ? ` Pentru modificări, contactați-i pe ${couple}.` : ""}
              </p>
            )}
            <form
              className="mt-12 space-y-6 text-left"
              onSubmit={(e: FormEvent) => e.preventDefault()}
            >
              <div>
                <label htmlFor="rsvp-name" className={`block ${label}`}>Numele tău <span aria-hidden="true">*</span></label>
                {(
                  <input
                    id="rsvp-name"
                    name="name"
                    autoComplete="name"
                    required
                    aria-required="true"
                    aria-invalid={nameError}
                    aria-describedby={nameError ? "rsvp-name-error" : undefined}
                    value={form.name}
                    onChange={(e) => { setForm({ ...form, name: e.target.value }); if (nameError) setNameError(false); }}
                    className={field}
                    placeholder="Nume și prenume"
                  />
                )}
                {nameError && <p id="rsvp-name-error" role="alert" className="mt-2 text-sm text-red-200">Te rugăm să scrii numele tău.</p>}
              </div>
              {data.askPeople !== false && (
                <div>
                  <label htmlFor="rsvp-people" className={`block ${label}`}>Numărul de persoane</label>
                  {(
                    <select id="rsvp-people" name="people" value={form.people} onChange={(e) => setForm({ ...form, people: e.target.value })} className={field}>
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n} className="bg-noir">{n}</option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              {data.askMenu !== false && (
                <div>
                  <label htmlFor="rsvp-menu" className={`block ${label}`}>Tip meniu</label>
                  {(
                    <select id="rsvp-menu" name="menu" value={form.menu} onChange={(e) => setForm({ ...form, menu: e.target.value })} className={field}>
                      <option value="standard" className="bg-noir">Standard</option>
                      <option value="vegetarian" className="bg-noir">Vegetarian</option>
                      <option value="vegan" className="bg-noir">Vegan</option>
                    </select>
                  )}
                </div>
              )}
              <div>
                <label htmlFor="rsvp-message" className={`block ${label}`}>Vrei să ne transmiți ceva?</label>
                {(
                  <textarea id="rsvp-message" name="message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${field} min-h-[110px] resize-none`} />
                )}
              </div>
            </form>

            {error && <p role="alert" className="mt-6 text-sm text-red-200">{error}</p>}

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                disabled={state === "sending"}
                onClick={() => send(true)}
                className="rounded-[4px] px-6 py-3 text-sm disabled:cursor-default disabled:opacity-90"
                style={{ background: "#3f6b46", color: "#fafaf6" }}
              >
                Da, confirm prezența
              </button>
              <button
                type="button"
                disabled={state === "sending"}
                onClick={() => send(false)}
                className="rounded-[4px] border border-white/40 px-6 py-3 text-sm disabled:cursor-default"
              >
                Nu pot să particip
              </button>
            </div>
          </>
        )}

        {data.rsvpDeadline && state !== "done-yes" && state !== "done-no" && (
          <p className="mt-8 text-[11px] uppercase tracking-[0.3em] opacity-70">Până pe {longDate(data.rsvpDeadline) || data.rsvpDeadline}</p>
        )}
        {!live && (
          <p className="mt-4 text-[10px] uppercase tracking-[0.3em] opacity-50">Previzualizare — răspunsurile nu se trimit</p>
        )}
      </div>
    </section>
  );
}
