import { cardDate, upcoming } from "@/lib/dates";
import { MODEL_IMAGES } from "@/lib/assets";
import { DEMOS } from "@/lib/demos";

/** What each design adds beyond the shared structure. */
type Extras = { includes: string; featured?: boolean };
const EXTRAS: Record<string, Extras> = {
  "minimal-ivory": { includes: "Program, hartă, RSVP", featured: true },
  "italian-romance": { includes: "Program, hartă, RSVP", featured: true },
  "black-tie": { includes: "Program, hartă, RSVP", featured: true },
  "floral-beige": { includes: "Program, hartă, RSVP", featured: true },
  "midnight-garden": { includes: "Program ilustrat, meniu", featured: true },
  "burgundy-seal": { includes: "Plic cu sigiliu, dress code", featured: true },
};

/** How many designs the landing page shows; the rest are one click away on /modele. */
export const FEATURED_MAX = 6;

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

export type CollectionModel = {
  slug: string;
  name: string;
  mood: string;
  bride: string;
  groom: string;
  /** Wedding date as printed on the card, e.g. "14 · 06 · 2026". */
  date: string;
  numeral: string;
  image: string;
  includes: string;
  /** Recommended: shown on the landing page. */
  featured: boolean;
};

/** Every design shown on the landing page and on /modele, in one place. */
export const COLLECTION: CollectionModel[] = DEMOS.map((d, i) => ({
  slug: d.slug,
  name: d.model,
  mood: d.mood,
  bride: d.bride,
  groom: d.groom,
  date: cardDate(upcoming(d.dateISO).date),
  numeral: ROMAN[i] ?? String(i + 1),
  image: MODEL_IMAGES[d.slug],
  ...(EXTRAS[d.slug] ?? { includes: "" }),
  featured: EXTRAS[d.slug]?.featured ?? false,
}));

/** The recommended designs for the landing page (flagged `featured`, capped at FEATURED_MAX). */
export const FEATURED = COLLECTION.filter((m) => m.featured).slice(0, FEATURED_MAX);

/** Display name of a model from its slug ("" when unknown). */
export const modelName = (slug?: string) => COLLECTION.find((m) => m.slug === slug)?.name ?? "";
