import { longDate, upcoming } from "@/lib/dates";
import { IMG, MODEL_IMAGES } from "@/lib/assets";
import { DEMOS, getDemo } from "@/lib/demos";


export type SectionKey =
  | "hero"
  | "countdown"
  | "couple"
  | "parents"
  | "civil"
  | "religious"
  | "party"
  | "schedule"
  | "menu"
  | "details"
  | "story"
  | "gallery"
  | "quote"
  | "thanks"
  | "rsvp";

/** `bgImage` (optional) is this section's own background picture; unset = the design's background colour. */
/** `bgColor` (optional) replaces the section's background colour; text colour follows automatically. */
export type Section = { key: SectionKey; label: string; enabled: boolean; bgImage?: string; /** Which part of the picture stays in view, e.g. "50% 30%". */ bgPos?: string; /** Darkening laid over the picture, 0-70 (%), so light text stays readable. */ bgDim?: number; bgColor?: string; font?: string };

/** Midnight Garden: the evening timeline with illustrations, the dinner menu and a star field. */
export const MIDNIGHT_SLUG = "midnight-garden";
/** Burgundy Seal: wax-seal envelope, framed cover photo, hairline timeline, dress code & hotel details. */
export const BURGUNDY_SLUG = "burgundy-seal";

/** Where the navigation links sit when the couple has not chosen: down the left side for these designs, in the top bar for the rest. */
export const NAV_LEFT_DEFAULT = ["italian-romance", MIDNIGHT_SLUG];
export const navOnLeft = (pos: string | undefined, modelSlug: string | undefined) =>
  pos === "left" ? true : pos === "top" ? false : !!modelSlug && NAV_LEFT_DEFAULT.includes(modelSlug);

/**
 * Optional extras a design offers on top of the standard sections (off by default, switch them on
 * in the editor): Midnight Garden has the evening timeline and the dinner menu, Burgundy Seal the
 * timeline and the dress-code/hotel page.
 */
const MODEL_EXTRAS: Record<string, SectionKey[]> = {
  [BURGUNDY_SLUG]: ["details"],
};
const EXTRA_KEYS: SectionKey[] = ["menu", "details"];

/**
 * The same sections, in the same order, for every design:
 *   1 couple's names · 2 date and countdown (with the parents) · 3 event details (civil and religious
 *   ceremony, party: day, date, address, map) · [program] · [our story] · [quote] · [photos of us] · RSVP · thank you
 * Only the cover, the date, the religious ceremony, the party, the RSVP and the thank-you start switched
 * on; everything else (parents, quote, photos, program, civil ceremony, the extras) starts off and the
 * couple turns on what they want.
 */
/** The one name of each section, shown in the "Secțiuni" tab and as the title of its card in the other tabs. */
export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: "Prima pagină",
  countdown: "Nunta noastră și părinții",
  couple: "Despre sărbătoriți",
  parents: "Părinții și nașii",
  quote: "Citat",
  gallery: "Poze cu noi",
  civil: "Cununia civilă",
  religious: "Cununia religioasă",
  party: "Petrecerea",
  schedule: "Programul evenimentului",
  menu: "Meniul",
  details: "Dress code și cazare",
  story: "Povestea noastră",
  rsvp: "Confirmare RSVP",
  thanks: "Mulțumire",
};

const ALL_SECTIONS: Section[] = [
  { key: "hero", label: SECTION_LABELS.hero, enabled: true },
  { key: "countdown", label: SECTION_LABELS.countdown, enabled: true },
  { key: "civil", label: SECTION_LABELS.civil, enabled: false },
  { key: "religious", label: SECTION_LABELS.religious, enabled: true },
  { key: "party", label: SECTION_LABELS.party, enabled: true },
  { key: "schedule", label: SECTION_LABELS.schedule, enabled: false },
  { key: "menu", label: SECTION_LABELS.menu, enabled: false },
  { key: "details", label: SECTION_LABELS.details, enabled: false },
  { key: "story", label: SECTION_LABELS.story, enabled: false },
  { key: "quote", label: SECTION_LABELS.quote, enabled: false },
  { key: "gallery", label: SECTION_LABELS.gallery, enabled: false },
  { key: "rsvp", label: SECTION_LABELS.rsvp, enabled: true },
  { key: "thanks", label: SECTION_LABELS.thanks, enabled: true },
];

function sectionsFor(modelSlug: string | undefined): Section[] {
  const extras = (modelSlug && MODEL_EXTRAS[modelSlug]) || [];
  return ALL_SECTIONS.filter((s) => !EXTRA_KEYS.includes(s.key) || extras.includes(s.key));
}

export const DEFAULT_SECTIONS: Section[] = sectionsFor(undefined);

/** Fonts the couple can set the cover names in (all loaded from Google Fonts in app/layout.tsx). */
export const HEADER_FONTS: Array<{ id: string; label: string; family: string; group: "Elegante" | "De mână" | "Moderne" }> = [
  { id: "cormorant", label: "Cormorant Garamond", family: '"Cormorant Garamond", serif', group: "Elegante" },
  { id: "playfair", label: "Playfair Display", family: '"Playfair Display", serif', group: "Elegante" },
  { id: "dmserif", label: "DM Serif Display", family: '"DM Serif Display", serif', group: "Elegante" },
  { id: "bodoni", label: "Bodoni Moda", family: '"Bodoni Moda", serif', group: "Elegante" },
  { id: "cinzel", label: "Cinzel", family: '"Cinzel", serif', group: "Elegante" },
  { id: "marcellus", label: "Marcellus", family: '"Marcellus", serif', group: "Elegante" },
  { id: "baskerville", label: "Libre Baskerville", family: '"Libre Baskerville", serif', group: "Elegante" },
  { id: "lora", label: "Lora", family: '"Lora", serif', group: "Elegante" },
  { id: "italianno", label: "Italianno", family: '"Italianno", cursive', group: "De mână" },
  { id: "greatvibes", label: "Great Vibes", family: '"Great Vibes", cursive', group: "De mână" },
  { id: "allura", label: "Allura", family: '"Allura", cursive', group: "De mână" },
  { id: "pinyon", label: "Pinyon Script", family: '"Pinyon Script", cursive', group: "De mână" },
  { id: "alexbrush", label: "Alex Brush", family: '"Alex Brush", cursive', group: "De mână" },
  { id: "parisienne", label: "Parisienne", family: '"Parisienne", cursive', group: "De mână" },
  { id: "dancing", label: "Dancing Script", family: '"Dancing Script", cursive', group: "De mână" },
  { id: "sacramento", label: "Sacramento", family: '"Sacramento", cursive', group: "De mână" },
  { id: "tangerine", label: "Tangerine", family: '"Tangerine", cursive', group: "De mână" },
  { id: "montserrat", label: "Montserrat", family: '"Montserrat", sans-serif', group: "Moderne" },
  { id: "josefin", label: "Josefin Sans", family: '"Josefin Sans", sans-serif', group: "Moderne" },
  { id: "manrope", label: "Manrope", family: '"Manrope", sans-serif', group: "Moderne" },
];
export const HEADER_FONT_SIZE = { min: 60, max: 160, step: 5 } as const;

export type IconKey = "pavilion" | "cocktail" | "cloche" | "disco" | "toast" | "clock" | "ring" | "cake" | "bouquet" | "church" | "books"
  | "c-rings" | "c-church" | "c-bouquet" | "c-cake" | "c-champagne" | "c-cocktail" | "c-dinner" | "c-disco" | "c-camera" | "c-heart";
export const ICON_OPTIONS: Array<{ id: IconKey; label: string }> = [
  { id: "pavilion", label: "Ceremonie" },
  { id: "ring", label: "Verighete" },
  { id: "cocktail", label: "Cocktail" },
  { id: "cloche", label: "Cină" },
  { id: "disco", label: "Dans" },
  { id: "cake", label: "Tort" },
  { id: "toast", label: "Toast" },
  { id: "clock", label: "Ceas" },
  { id: "bouquet", label: "Buchet" },
  { id: "church", label: "Biserică" },
  { id: "books", label: "Cărți" },
];

/** Coloured flat illustrations (they keep their own colours instead of following the text colour). */
export const COLOR_ICON_OPTIONS: Array<{ id: IconKey; label: string }> = [
  { id: "c-rings", label: "Verighete" },
  { id: "c-church", label: "Biserică" },
  { id: "c-bouquet", label: "Buchet" },
  { id: "c-cake", label: "Tort" },
  { id: "c-champagne", label: "Șampanie" },
  { id: "c-cocktail", label: "Cocktail" },
  { id: "c-dinner", label: "Cină" },
  { id: "c-disco", label: "Dans" },
  { id: "c-camera", label: "Foto" },
  { id: "c-heart", label: "Inimă" },
];
/** True for the coloured drawings. */
export const isColorIcon = (k: string) => k.startsWith("c-");

/** One stop on the evening timeline. */
export type ScheduleItem = { time: string; title: string; desc: string; icon: IconKey };
/** One course of the dinner menu ("Aperitiv", "Fel principal"...). `note` is the small italic line. */

export type MenuCourse = { label: string; text: string; note: string };

export type InvitationContent = {
  // hero
  heroImage: string;
  /** Which part of the cover picture stays in view, e.g. "50% 30%" (default: centre). */
  heroImagePos?: string;
  /** Darkening over the cover picture, 0-70 (%). */
  heroImageDim?: number;
  heroIntro: string;
  heroSmall: string;
  brideFirst: string;
  brideLast: string;
  groomFirst: string;
  groomLast: string;
  headerFont: string;
  /** Size of the cover text (names and title) as a percentage of the design's own size. */
  headerFontSize: number;
  headerReplacement: string;
  // side menu of the invitation: the title at the top and the name of each link
  navTitle: string;
  /** Show the title (and the date under it) in the top-left corner. */
  navTitleShow: boolean;
  /** Font for the header title/date and the menu links (a HEADER_FONTS id); empty = the design's own. */
  navFont: string;
  /** "left" = links down the left side, "top" = in the header; unset = the design's own choice. */
  navPosition?: "left" | "top";
  /** Small line under the header title; unset = the wedding date text. */
  navSub?: string;
  navStory: string;
  navWhen: string;
  navWhere: string;
  navProgram: string;
  navRsvp: string;
  // countdown
  date: string;
  time: string;
  dateLabel: string;
  // parents
  /** Parents and godparents sit inside the "Nunta noastră" section; this switches them on. */
  showParents?: boolean;
  parentsLabel: string;
  parentsNames: string;
  godparentsLabel: string;
  godparentsNames: string;
  // civil
  civilVenue: string;
  civilAddress: string;
  civilCity: string;
  /** Google Maps place id picked in the editor (empty = typed by hand). */
  civilPlaceId: string;
  /** How "Detaliile evenimentului" is laid out: one under another, in a horizontal row, or as an illustrated timeline. */
  detailsLayout: "stacked" | "columns" | "timeline";
  /** The picture next to each ceremony in the timeline layout: a drawing key from the gallery (IconKey) or the couple's own image (data URL or link). */
  civilIcon: string;
  religiousIcon: string;
  partyIcon: string;
  /** Show the map itself in the invitation instead of the "Vezi hartă" button. */
  civilShowMap: boolean;
  civilDate: string;
  // religious
  religiousVenue: string;
  religiousAddress: string;
  religiousCity: string;
  religiousPlaceId: string;
  religiousShowMap: boolean;
  religiousDate: string;
  // party
  partyVenue: string;
  partyAddress: string;
  partyCity: string;
  partyPlaceId: string;
  partyShowMap: boolean;
  partyDate: string;
  // evening timeline
  scheduleTitle: string;
  scheduleNote: string;
  schedule: ScheduleItem[];
  // dinner menu
  menuTitle: string;
  menuSubtitle: string;
  menuCourses: MenuCourse[];
  // details (Burgundy Seal): dress code palette, hotel, thank-you photo, envelope intro
  dressColors: string[];
  dressNote: string;
  hotelName: string;
  hotelPhone: string;
  thanksImage: string;
  envelope: boolean;
  // story / description
  storyTitle: string;
  storyText: string;
  // quote (optional section)
  quoteText: string;
  quoteAuthor: string;
  // photos of the couple (optional section): picture data URLs or links
  galleryPhotos: string[];
  // thanks
  thanksTitle: string;
  thanksText: string;
  // rsvp
  rsvpDeadline: string;
  askMenu: boolean;
  askPeople: boolean;
  // sections
  sections: Section[];
  /** 2 = the optional sections start switched off (older invitations are cleaned up once on load). */
  sectionsVersion: number;
};

export const DEFAULT_CONTENT: InvitationContent = {
  heroImage: IMG.hero,
  heroIntro: "Vă invităm la nunta noastră",
  heroSmall: "♡",
  brideFirst: "Ioana",
  brideLast: "",
  groomFirst: "Andrei",
  groomLast: "",
  headerFont: "cormorant",
  headerFontSize: 100,
  navTitle: "Nunta noastră",
  navTitleShow: true,
  navFont: "",
  navStory: "Ce?",
  navWhen: "Când?",
  navWhere: "Unde?",
  navProgram: "Program",
  navRsvp: "Confirmare",
  headerReplacement: "Ioana & Andrei",
  date: "2027-06-12",
  time: "17:00",
  dateLabel: "12 iunie 2027",
  parentsLabel: "Părinții noștri",
  parentsNames: "Maria și Cristi Popescu\nIoana și Mihai Ionescu",
  godparentsLabel: "Împreună cu nașii",
  godparentsNames: "Andreea și Vlad Marin",
  civilVenue: "",
  civilAddress: "",
  civilCity: "",
  civilPlaceId: "",
  detailsLayout: "stacked",
  civilIcon: "ring",
  religiousIcon: "pavilion",
  partyIcon: "cake",
  civilShowMap: false,
  civilDate: "",
  religiousVenue: "Biserica Sfinții Apostoli Petru și Pavel",
  religiousAddress: "Strada Ion Iuga, 65",
  religiousCity: "Săliștea de Sus",
  religiousPlaceId: "",
  religiousShowMap: false,
  religiousDate: "17:00",
  partyVenue: "Domeniul Manasia",
  partyAddress: "Aleea Eroilor",
  partyCity: "Vișeu de Sus",
  partyPlaceId: "",
  partyShowMap: false,
  partyDate: "18:30",
  scheduleTitle: "Programul evenimentului",
  scheduleNote: "",
  schedule: [
    { time: "17:00", title: "Ceremonia", desc: "La biserică · intrarea se face cu 15 minute mai devreme", icon: "pavilion" },
    { time: "19:00", title: "Vin fiert și cocktailuri", desc: "În foaier, sub candelabre", icon: "cocktail" },
    { time: "19:30", title: "Cina la lumina lumânărilor", desc: "În salonul principal", icon: "cloche" },
    { time: "21:30", title: "Primul dans", desc: "Urmat de dansul nașilor și al părinților", icon: "disco" },
    { time: "00:00", title: "Tortul mirilor", desc: "Un pahar de șampanie pentru toți invitații", icon: "toast" },
    { time: "02:00", title: "Ultimul dans", desc: "Ne vedem pe ringul de dans până la ultima melodie", icon: "clock" },
  ],
  menuTitle: "Cina",
  menuSubtitle: "Domeniul Manasia · 19:30",
  menuCourses: [
    { label: "Pentru început", text: "Scoici sote, sos de unt cu șampanie", note: "" },
    { label: "Apoi", text: "Mușchi de vită, trufe negre, cartofi sufflé", note: "sau risotto cu ciuperci pentru vegetarieni" },
    { label: "Pentru final", text: "Croquembouche cu castane glasate", note: "" },
    { label: "Toată noaptea", text: "Șampanie și vinuri selecționate", note: "" },
  ],
  dressColors: ["#4a1c26", "#14573a", "#1c1c1c", "#808080", "#fffdf0"],
  dressNote: "",
  hotelName: "Hotel Central",
  hotelPhone: "+40 722 000 000",
  thanksImage: IMG.heroCouple,
  envelope: true,
  storyTitle: "Cum totul a început",
  storyText: "Ne-am cunoscut într-o seară de toamnă, în Cișmigiu...",
  quoteText: "Iubirea nu înseamnă să ne privim unul pe altul, ci să privim împreună în aceeași direcție.",
  quoteAuthor: "Antoine de Saint-Exupéry",
  galleryPhotos: [],
  thanksTitle: "Cu drag",
  thanksText: "Vă mulțumim că ne sunteți alături.",
  rsvpDeadline: "2027-05-01",
  askMenu: true,
  askPeople: true,
  sections: DEFAULT_SECTIONS,
  sectionsVersion: 5,
};

/** Stored content may be partial (older invitations); always read it through this. */
/** "2026/05/09 16:00" → "16:00"; anything without a time → "". Pads "9:30" to "09:30". */
export function timeOnly(v: unknown): string {
  const m = typeof v === "string" ? v.match(/(\d{1,2}):(\d{2})/) : null;
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
}

/** The thank-you is always the closing section, whatever order an older invitation was saved in. */
export function thanksLast<T extends { key: string }>(sections: T[]): T[] {
  return [...sections.filter((s) => s.key !== "thanks"), ...sections.filter((s) => s.key === "thanks")];
}

/**
 * For each section that is optional (or a sample until the couple writes their own): does the invitation
 * hold anything the couple actually wrote for it? Invitations saved when every section started on carry
 * these sections switched on with only the sample text, so the first load switches those off.
 */
const HAS_OWN_CONTENT: Partial<Record<SectionKey, (c: InvitationContent) => boolean>> = {
  gallery: (c) => Array.isArray(c.galleryPhotos) && c.galleryPhotos.length > 0,
  quote: (c) => !!c.quoteText && c.quoteText !== DEFAULT_CONTENT.quoteText,
  parents: (c) => (!!c.parentsNames && c.parentsNames !== DEFAULT_CONTENT.parentsNames) || (!!c.godparentsNames && c.godparentsNames !== DEFAULT_CONTENT.godparentsNames),
  story: (c) => (!!c.storyText && c.storyText !== DEFAULT_CONTENT.storyText) || (!!c.storyTitle && c.storyTitle !== DEFAULT_CONTENT.storyTitle),
  couple: (c) => !!(c.brideLast || c.groomLast),
  schedule: (c) => JSON.stringify(c.schedule) !== JSON.stringify(DEFAULT_CONTENT.schedule),
  civil: (c) => !!(c.civilVenue || c.civilAddress || c.civilDate),
};

export function withDefaults(
  content: Partial<InvitationContent> | null | undefined,
  modelSlug?: string,
): InvitationContent {
  const base = sectionsFor(modelSlug);
  const merged = { ...DEFAULT_CONTENT, ...(content ?? {}) };
  // The ceremonies and the party only carry a time now (the wedding date is the one above): older
  // invitations saved "2026-05-09 17:00", keep just the "17:00".
  for (const k of ["civilDate", "religiousDate", "partyDate"] as const) merged[k] = timeOnly(merged[k]);
  // Parents used to be a section of their own; now they are part of the date section. Keep what was switched on.
  if ((content ?? {}).showParents === undefined) {
    const old = (content?.sections as Section[] | undefined)?.find((x) => x.key === "parents");
    merged.showParents = !!old?.enabled;
  }
  // Keep the saved order/toggles, drop sections this model doesn't have, and slot in any it is missing.
  let sections = (merged.sections ?? base).filter((s) => base.some((b) => b.key === s.key));
  base.forEach((d, i) => {
    if (sections.some((s) => s.key === d.key)) return;
    const prev = base.slice(0, i).reverse().find((p) => sections.some((s) => s.key === p.key));
    const at = prev ? sections.findIndex((s) => s.key === prev.key) + 1 : sections.length;
    sections.splice(at, 0, d);
  });
  // One-time cleanup of invitations saved before the optional sections started switched off.
  const raw = (content ?? {}) as Partial<InvitationContent>;
  if (raw.sections && raw.sectionsVersion === undefined) {
    sections = sections.map((x) => {
      const has = HAS_OWN_CONTENT[x.key];
      return has && x.enabled && !has(merged) ? { ...x, enabled: false } : x;
    });
  }
  sections = sections.map((x) => ({ ...x, label: SECTION_LABELS[x.key] ?? x.label }));
  // Version 5: the quote and the photos come right under "Povestea noastră". Applied once to older invitations.
  if ((raw.sectionsVersion ?? 0) < 5) {
    const tail = ["quote", "gallery"].map((k) => sections.find((x) => x.key === k)).filter(Boolean) as Section[];
    sections = sections.filter((x) => x.key !== "gallery" && x.key !== "quote");
    const at = sections.findIndex((x) => x.key === "story") + 1;
    sections.splice(at > 0 ? at : sections.length, 0, ...tail);
    merged.sectionsVersion = 5;
  }
  // Version 4: RSVP second to last, the thank-you last. Applied once to older invitations; free to change afterwards.
  if ((raw.sectionsVersion ?? 0) < 4) {
    const end = ["rsvp", "thanks"].map((k) => sections.find((x) => x.key === k)).filter(Boolean) as Section[];
    sections = [...sections.filter((x) => x.key !== "rsvp" && x.key !== "thanks"), ...end];
    merged.sectionsVersion = 5;
  }
  return { ...merged, sections };
}

/** Content a brand-new invitation starts from for the given model. */
export function startingContent(modelSlug: string | undefined): InvitationContent {
  if (modelSlug === MIDNIGHT_SLUG) {
    return {
      ...DEFAULT_CONTENT,
      heroImage: MODEL_IMAGES[MIDNIGHT_SLUG],
      scheduleTitle: "Seara",
      scheduleNote: "Drumul de la biserică până la locația petrecerii durează zece minute, iar vremea poate fi răcoroasă.",
    };
  }
  if (modelSlug === BURGUNDY_SLUG) {
    return {
      ...DEFAULT_CONTENT,
      heroImage: MODEL_IMAGES[BURGUNDY_SLUG],
      thanksImage: "/images/gallery/g26.jpg",
      scheduleTitle: "Program",
      scheduleNote: "",
      schedule: [
        { time: "17:00", title: "Ceremonia", desc: "", icon: "clock" },
        { time: "18:30", title: "Cocktail", desc: "", icon: "clock" },
        { time: "19:30", title: "Cina și toasturi", desc: "", icon: "clock" },
        { time: "21:30", title: "Să petrecem!", desc: "", icon: "clock" },
        { time: "00:00", title: "Artificii și rămas bun", desc: "", icon: "clock" },
      ],
    };
  }
  // The classic designs start on their own cover photo (the picture on their card), so "Alege invitația"
  // gives the couple the invitation they just looked at.
  const cover = modelSlug ? MODEL_IMAGES[modelSlug] : undefined;
  if (modelSlug && cover) {
    return { ...DEFAULT_CONTENT, heroImage: cover };
  }
  return DEFAULT_CONTENT;
}

/**
 * True when a hero image is empty or one of the pictures the designs themselves start with, i.e. the
 * couple has not uploaded or picked their own. Only then does switching design swap the picture too.
 */
export function isStockHeroImage(src: string | undefined): boolean {
  if (!src) return true;
  return src === IMG.hero || src === IMG.heroCouple || src === IMG.heroHands || Object.values(MODEL_IMAGES).includes(src);
}

/** The demo invitation shown in the collection for each of the newer models. */
/**
 * Every demo is the real invitation in the real structure (names, date and countdown, parents, civil
 * ceremony, religious ceremony, party, RSVP, thank you), so a visitor sees exactly what they would get.
 */
function demoContent(slug: string): InvitationContent {
  const couple = getDemo(slug); // each demo has its own couple (see demos.ts)
  const { date, time } = upcoming(couple.dateISO);
  const church = couple.program.find((e) => /religioas/i.test(e.n));
  const afterChurch = couple.program.find((e) => e !== church && /^\d/.test(e.t));
  return withDefaults(
    {
      ...startingContent(slug),
      brideFirst: couple.bride,
      groomFirst: couple.groom,
      headerReplacement: `${couple.bride} & ${couple.groom}`,
      date,
      time,
      // The demo's own date (not the starting content's), the same everywhere on the page.
      dateLabel: longDate(date),
      civilVenue: "Primăria Sectorului 1",
      civilAddress: "Str. Ion Câmpineanu 9",
      civilCity: "București",
      civilDate: "12:00",
      religiousVenue: church?.d ?? "Biserica Sfântul Anton",
      religiousAddress: "Str. Sfântul Anton 12",
      religiousCity: "București",
      religiousDate: church?.t ?? time,
      partyVenue: couple.venue,
      partyAddress: couple.venueArea,
      partyCity: "",
      partyDate: afterChurch?.t ?? "19:00",
      storyTitle: couple.storyTitle,
      storyText: couple.story,
      sections: sectionsFor(slug).map((x) => (x.key === "civil" ? { ...x, enabled: true } : x)),
      sectionsVersion: 5,
    },
    slug,
  );
}
export const DESIGN_DEMOS: Record<string, InvitationContent> = Object.fromEntries(
  DEMOS.map((d) => [d.slug, demoContent(d.slug)]),
);
/** @deprecated use DESIGN_DEMOS[MIDNIGHT_SLUG] */
export const MIDNIGHT_DEMO = DESIGN_DEMOS[MIDNIGHT_SLUG];
